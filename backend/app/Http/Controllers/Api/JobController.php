<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Category;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class JobController extends Controller
{
    public function index(Request $request)
    {
        $query = Job::with(['company', 'category'])
            ->active()
            ->whereHas('company', function ($q) {
                $q->approved();
            });

        // Search
        if ($request->has('search') && $request->search) {
            $query->search($request->search);
        }

        // Filter by category
        if ($request->has('category') && $request->category) {
            $query->byCategory($request->category);
        }

        // Filter by location
        if ($request->has('location') && $request->location) {
            $query->byLocation($request->location);
        }

        // Filter by employment type
        if ($request->has('employment_type') && $request->employment_type) {
            $query->byEmploymentType($request->employment_type);
        }

        // Filter by experience level
        if ($request->has('experience_level') && $request->experience_level) {
            $query->where('experience_level', $request->experience_level);
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $jobs = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    public function show($id)
    {
        $job = Job::with(['company', 'category', 'applications'])
            ->findOrFail($id);

        // Increment views
        $job->incrementViews();

        // Check if user has applied or saved
        $user = auth()->user();
        $hasApplied = $user ? $user->hasAppliedTo($job->id) : false;
        $hasSaved = $user ? $user->hasSaved($job->id) : false;

        return response()->json([
            'success' => true,
            'data' => [
                'job' => $job,
                'has_applied' => $hasApplied,
                'has_saved' => $hasSaved,
                'applications_count' => $job->getApplicationsCount(),
            ]
        ]);
    }

    public function featured()
    {
        $jobs = Job::with(['company', 'category'])
            ->active()
            ->whereHas('company', function ($q) {
                $q->approved();
            })
            ->orderBy('views', 'desc')
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    public function categories()
    {
        $categories = Category::active()
            ->withCount(['jobs' => function ($query) {
                $query->active();
            }])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    public function statistics()
    {
        $stats = [
            'total_jobs' => Job::active()->count(),
            'total_companies' => \App\Models\Company::approved()->count(),
            'total_applicants' => \App\Models\User::byRole('seeker')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}
