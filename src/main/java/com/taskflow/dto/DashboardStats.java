package com.taskflow.dto;

import java.util.List;

public class DashboardStats {
    private long totalTasks;
    private long completedTasks;
    private long pendingTasks;
    private long inProgressTasks;
    private long overdueTasks;
    private long dueSoonTasks;
    private long criticalTasks;
    private long highPriorityTasks;
    private double completionRate;
    private List<TaskResponse> recentTasks;
    private List<TaskResponse> upcomingTasks;
    private List<TaskResponse> overdueSummary;

    public long getTotalTasks() { return totalTasks; }
    public void setTotalTasks(long totalTasks) { this.totalTasks = totalTasks; }
    public long getCompletedTasks() { return completedTasks; }
    public void setCompletedTasks(long completedTasks) { this.completedTasks = completedTasks; }
    public long getPendingTasks() { return pendingTasks; }
    public void setPendingTasks(long pendingTasks) { this.pendingTasks = pendingTasks; }
    public long getInProgressTasks() { return inProgressTasks; }
    public void setInProgressTasks(long inProgressTasks) { this.inProgressTasks = inProgressTasks; }
    public long getOverdueTasks() { return overdueTasks; }
    public void setOverdueTasks(long overdueTasks) { this.overdueTasks = overdueTasks; }
    public long getDueSoonTasks() { return dueSoonTasks; }
    public void setDueSoonTasks(long dueSoonTasks) { this.dueSoonTasks = dueSoonTasks; }
    public long getCriticalTasks() { return criticalTasks; }
    public void setCriticalTasks(long criticalTasks) { this.criticalTasks = criticalTasks; }
    public long getHighPriorityTasks() { return highPriorityTasks; }
    public void setHighPriorityTasks(long highPriorityTasks) { this.highPriorityTasks = highPriorityTasks; }
    public double getCompletionRate() { return completionRate; }
    public void setCompletionRate(double completionRate) { this.completionRate = completionRate; }
    public List<TaskResponse> getRecentTasks() { return recentTasks; }
    public void setRecentTasks(List<TaskResponse> recentTasks) { this.recentTasks = recentTasks; }
    public List<TaskResponse> getUpcomingTasks() { return upcomingTasks; }
    public void setUpcomingTasks(List<TaskResponse> upcomingTasks) { this.upcomingTasks = upcomingTasks; }
    public List<TaskResponse> getOverdueSummary() { return overdueSummary; }
    public void setOverdueSummary(List<TaskResponse> overdueSummary) { this.overdueSummary = overdueSummary; }
}
