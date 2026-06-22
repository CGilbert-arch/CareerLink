<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Job;
use App\Models\Company;
use App\Models\Application;
use App\Models\ActivityLog;
use App\Models\Notification;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboard(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $stats = [
            'total_users' => User::count(),
            'total_jobs' => Job::count(),
            'total_companies' => Company::count(),
            'total_applications' => Application::count(),
            'active_jobs' => Job::active()->count(),
            'pending_companies' => Company::where('approval_status', 'pending')->count(),
            'seekers' => User::byRole('seeker')->count(),
            'employers' => User::byRole('employer')->count(),
        ];

        $recentUsers = User::orderBy('created_at', 'desc')->take(5)->get();
        $recentJobs = Job::with('company')->orderBy('created_at', 'desc')->take(5)->get();
        $recentLogs = ActivityLog::orderBy('created_at', 'desc')->take(10)->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'recent_users' => $recentUsers,
                'recent_jobs' => $recentJobs,
                'recent_logs' => $recentLogs,
            ]
        ]);
    }

    public function users(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $query = User::with('company');

        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        if ($request->has('role') && $request->role) {
            $query->byRole($request->role);
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    public function updateUserStatus(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $user = User::findOrFail($id);
        $user->update(['status' => $request->status]);

        ActivityLog::log(
            'user_status_updated',
            "Admin updated user {$user->email} status to {$request->status}",
            User::class,
            $user->id
        );

        return response()->json([
            'success' => true,
            'message' => 'User status updated.',
            'data' => $user
        ]);
    }

    public function deleteUser(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Cannot delete your own account.'], 422);
        }

        ActivityLog::log(
            'user_deleted',
            "Admin deleted user: {$user->email}",
            User::class,
            $user->id
        );

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.'
        ]);
    }

    public function pendingCompanies(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $companies = Company::with('user')
            ->where('approval_status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    public function approveCompany(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $company = Company::findOrFail($id);
        $company->update(['approval_status' => 'approved']);

        // Notify employer
        Notification::create([
            'user_id' => $company->user_id,
            'title' => 'Company Approved',
            'message' => "Your company '{$company->company_name}' has been approved. You can now post jobs.",
            'type' => 'company_approved',
            'data' => json_encode(['company_id' => $company->id]),
        ]);

        ActivityLog::log(
            'company_approved',
            "Admin approved company: {$company->company_name}",
            Company::class,
            $company->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Company approved.',
            'data' => $company
        ]);
    }

    public function rejectCompany(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $company = Company::findOrFail($id);
        $company->update(['approval_status' => 'rejected']);

        // Notify employer
        Notification::create([
            'user_id' => $company->user_id,
            'title' => 'Company Application Rejected',
            'message' => "Your company '{$company->company_name}' application was rejected. Reason: " . ($request->reason ?? 'No reason provided.'),
            'type' => 'company_rejected',
            'data' => json_encode(['company_id' => $company->id]),
        ]);

        ActivityLog::log(
            'company_rejected',
            "Admin rejected company: {$company->company_name}",
            Company::class,
            $company->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Company rejected.',
            'data' => $company
        ]);
    }

    public function allJobs(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $query = Job::with(['company', 'category'])->withCount('applications');

        if ($request->has('search') && $request->search) {
            $query->where('title', 'like', "%{$request->search}%");
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        $jobs = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    public function deleteJob(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $job = Job::findOrFail($id);

        ActivityLog::log(
            'job_deleted_by_admin',
            "Admin deleted job: {$job->title}",
            Job::class,
            $job->id
        );

        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully.'
        ]);
    }

    public function activityLogs(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $logs = ActivityLog::orderBy('created_at', 'desc')->paginate(50);

        return response()->json([
            'success' => true,
            'data' => $logs
        ]);
    }
}
