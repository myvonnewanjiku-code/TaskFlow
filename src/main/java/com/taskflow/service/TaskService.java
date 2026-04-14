package com.taskflow.service;

import com.taskflow.dto.DashboardStats;
import com.taskflow.dto.TaskRequest;
import com.taskflow.dto.TaskResponse;
import com.taskflow.model.Task;
import com.taskflow.model.Task.Status;
import com.taskflow.model.User;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    public List<TaskResponse> getAllTasks(String username) {
        User user = getUser(username);
        return taskRepository.findByUserId(user.getId())
                .stream()
                .map(this::refreshStatus)
                .map(TaskResponse::from)
                .collect(Collectors.toList());
    }

    public TaskResponse getTaskById(Long taskId, String username) {
        User user = getUser(username);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        if (!task.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        return TaskResponse.from(refreshStatus(task));
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request, String username) {
        User user = getUser(username);
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority() != null ? request.getPriority() : Task.Priority.MEDIUM);
        task.setStatus(request.getStatus() != null ? request.getStatus() : Status.PENDING);
        task.setDueDate(request.getDueDate());
        task.setCategory(request.getCategory());
        task.setTags(request.getTags());
        task.setUser(user);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, TaskRequest request, String username) {
        User user = getUser(username);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        if (!task.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        if (request.getCategory() != null) task.setCategory(request.getCategory());
        if (request.getTags() != null) task.setTags(request.getTags());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
            if (request.getStatus() == Status.COMPLETED) {
                task.setCompletedAt(LocalDateTime.now());
            }
        }

        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse markComplete(Long taskId, String username) {
        User user = getUser(username);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        if (!task.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        task.setStatus(Status.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long taskId, String username) {
        User user = getUser(username);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        if (!task.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        taskRepository.delete(task);
    }

    public List<TaskResponse> getOverdueTasks(String username) {
        User user = getUser(username);
        return taskRepository.findOverdueTasks(user.getId(), LocalDate.now())
                .stream().map(TaskResponse::from).collect(Collectors.toList());
    }

    public List<TaskResponse> getDueSoonTasks(String username) {
        User user = getUser(username);
        return taskRepository.findDueSoonTasks(user.getId(), LocalDate.now(), LocalDate.now().plusDays(2))
                .stream().map(TaskResponse::from).collect(Collectors.toList());
    }

    public List<TaskResponse> searchTasks(String keyword, String username) {
        User user = getUser(username);
        return taskRepository.searchTasks(user.getId(), keyword)
                .stream().map(TaskResponse::from).collect(Collectors.toList());
    }

    public DashboardStats getDashboardStats(String username) {
        User user = getUser(username);
        Long userId = user.getId();
        LocalDate today = LocalDate.now();

        DashboardStats stats = new DashboardStats();
        stats.setTotalTasks(taskRepository.countByUserId(userId));
        stats.setCompletedTasks(taskRepository.countByUserIdAndStatus(userId, Status.COMPLETED));
        stats.setPendingTasks(taskRepository.countByUserIdAndStatus(userId, Status.PENDING));
        stats.setInProgressTasks(taskRepository.countByUserIdAndStatus(userId, Status.IN_PROGRESS));
        stats.setOverdueTasks(taskRepository.countOverdueByUserId(userId, today));

        List<TaskResponse> dueSoon = getDueSoonTasks(username);
        stats.setDueSoonTasks(dueSoon.size());

        long total = stats.getTotalTasks();
        stats.setCompletionRate(total > 0 ? (double) stats.getCompletedTasks() / total * 100 : 0);

        // Recent tasks (last 5)
        List<TaskResponse> allTasks = getAllTasks(username);
        stats.setRecentTasks(allTasks.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5).collect(Collectors.toList()));

        // Upcoming tasks (due soon)
        stats.setUpcomingTasks(dueSoon);

        // Overdue summary
        stats.setOverdueSummary(getOverdueTasks(username));

        // Priority counts
        stats.setCriticalTasks(allTasks.stream()
                .filter(t -> t.getPriority() == Task.Priority.CRITICAL && t.getStatus() != Status.COMPLETED)
                .count());
        stats.setHighPriorityTasks(allTasks.stream()
                .filter(t -> t.getPriority() == Task.Priority.HIGH && t.getStatus() != Status.COMPLETED)
                .count());

        return stats;
    }

    // Refresh overdue status on read
    private Task refreshStatus(Task task) {
        if (task.getStatus() != Status.COMPLETED && task.isOverdue()) {
            if (task.getStatus() != Status.OVERDUE) {
                task.setStatus(Status.OVERDUE);
                taskRepository.save(task);
            }
        }
        return task;
    }
}
