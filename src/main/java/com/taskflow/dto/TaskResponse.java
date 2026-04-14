package com.taskflow.dto;

import com.taskflow.model.Task;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private Task.Priority priority;
    private Task.Status status;
    private LocalDate dueDate;
    private String category;
    private String tags;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;
    private boolean overdue;
    private boolean dueSoon;

    public static TaskResponse from(Task task) {
        TaskResponse r = new TaskResponse();
        r.id = task.getId();
        r.title = task.getTitle();
        r.description = task.getDescription();
        r.priority = task.getPriority();
        r.status = task.getStatus();
        r.dueDate = task.getDueDate();
        r.category = task.getCategory();
        r.tags = task.getTags();
        r.createdAt = task.getCreatedAt();
        r.updatedAt = task.getUpdatedAt();
        r.completedAt = task.getCompletedAt();
        r.overdue = task.isOverdue();
        r.dueSoon = task.isDueSoon();
        return r;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Task.Priority getPriority() { return priority; }
    public Task.Status getStatus() { return status; }
    public LocalDate getDueDate() { return dueDate; }
    public String getCategory() { return category; }
    public String getTags() { return tags; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public boolean isOverdue() { return overdue; }
    public boolean isDueSoon() { return dueSoon; }
}
