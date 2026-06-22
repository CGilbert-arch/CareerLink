<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\EmployerController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\SavedJobController;
use App\Http\Controllers\Api\NotificationController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public job routes
Route::get('/jobs', [JobController::class, 'index']);
Route::get('/jobs/featured', [JobController::class, 'featured']);
Route::get('/jobs/{id}', [JobController::class, 'show']);
Route::get('/categories', [JobController::class, 'categories']);
Route::get('/statistics', [JobController::class, 'statistics']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/profile/resume', [AuthController::class, 'uploadResume']);
    
    // Applications
    Route::post('/jobs/{id}/apply', [ApplicationController::class, 'store']);
    Route::get('/applications', [ApplicationController::class, 'index']);
    Route::get('/applications/{id}', [ApplicationController::class, 'show']);
    
    // Saved Jobs
    Route::post('/jobs/{id}/save', [SavedJobController::class, 'toggle']);
    Route::get('/saved-jobs', [SavedJobController::class, 'index']);
    
    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    
    // Employer routes
    Route::prefix('employer')->group(function () {
        Route::get('/dashboard', [EmployerController::class, 'dashboard']);
        Route::get('/jobs', [EmployerController::class, 'myJobs']);
        Route::post('/jobs', [EmployerController::class, 'createJob']);
        Route::put('/jobs/{id}', [EmployerController::class, 'updateJob']);
        Route::delete('/jobs/{id}', [EmployerController::class, 'deleteJob']);
        Route::get('/jobs/{id}/applicants', [EmployerController::class, 'jobApplicants']);
        Route::put('/applications/{id}/status', [EmployerController::class, 'updateApplicationStatus']);
        Route::put('/profile', [EmployerController::class, 'updateCompanyProfile']);
    });
    
    // Admin routes
    Route::prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::put('/users/{id}/status', [AdminController::class, 'updateUserStatus']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::get('/companies/pending', [AdminController::class, 'pendingCompanies']);
        Route::post('/companies/{id}/approve', [AdminController::class, 'approveCompany']);
        Route::post('/companies/{id}/reject', [AdminController::class, 'rejectCompany']);
        Route::get('/jobs', [AdminController::class, 'allJobs']);
        Route::delete('/jobs/{id}', [AdminController::class, 'deleteJob']);
        Route::get('/activity-logs', [AdminController::class, 'activityLogs']);
    });
});
