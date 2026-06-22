<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Application;
use App\Models\ActivityLog;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EmployerController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json(['success' => false, 'message' => 'Company profile not found.'], 404);
        }

        $totalJobs = Job::where('company_id', $company->id)->count();
        $activeJobs = Job::where('company_id', $company->id)->active()->count();
        $totalApplications = Application::whereHas('job', fn($q) => $q->where('company_id', $company->id))->count();
        $totalViews = Job::where('company_id', $company->id)->sum('views');

        $recentApplications = Application::with(['user', 'job'])
            ->whereHas('job', fn($q) => $q->where('company_id', $company->id))
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_jobs' => $totalJobs,
                    'active_jobs' => $activeJobs,
                    'total_applications' => $totalApplications,
                    'total_views' => $totalViews,
                ],
                'recent_applications' => $recentApplications,
                'company' => $company,
            ]
        ]);
    }

    public function myJobs(Request $request)
    {
        $company = $request->user()->company;

        if (!$company) {
            return response()->json(['success' => false, 'message' => 'Company profile not found.'], 404);
        }

        $jobs = Job::with(['category'])
            ->where('company_id', $company->id)
            ->withCount('applications')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    public function createJob(Request $request)
    {
        $company = $request->user()->company;

        if (!$company || !$company->isApproved()) {
            return response()->json([
                'success' => false,
                'message' => 'Your company must be approved before posting jobs.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'requirements' => 'nullable|array',
            'responsibilities' => 'nullable|array',
            'location' => 'required|string|max:255',
            'employment_type' => 'required|in:full-time,part-time,contract,remote,internship',
            'experience_level' => 'required|in:entry,mid,senior,lead',
            'category_id' => 'required|exists:categories,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'salary_currency' => 'nullable|string|max:10',
            'deadline' => 'nullable|date|after:today',
            'skills_required' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $job = Job::create([
            'company_id' => $company->id,
            'category_id' => $request->category_id,
            'title' => $request->title,
            'description' => $request->description,
            'requirements' => $request->requirements ?? [],
            'responsibilities' => $request->responsibilities ?? [],
            'location' => $request->location,
            'employment_type' => $request->employment_type,
            'experience_level' => $request->experience_level,
            'salary_min' => $request->salary_min,
            'salary_max' => $request->salary_max,
            'salary_currency' => $request->salary_currency ?? 'USD',
            'deadline' => $request->deadline,
            'benefits' => $request->benefits ?? [],
            'status' => 'active',
        ]);

        ActivityLog::log(
            'job_created',
            "Employer {$request->user()->email} created job: {$job->title}",
            Job::class,
            $job->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Job posted successfully.',
            'data' => $job->load(['company', 'category'])
        ], 201);
    }

    public function updateJob(Request $request, $id)
    {
        $company = $request->user()->company;
        $job = Job::where('company_id', $company->id)->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'requirements' => 'nullable|array',
            'responsibilities' => 'nullable|array',
            'location' => 'sometimes|string|max:255',
            'employment_type' => 'sometimes|in:full-time,part-time,contract,remote,internship',
            'experience_level' => 'sometimes|in:entry,mid,senior,lead',
            'category_id' => 'sometimes|exists:categories,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'deadline' => 'nullable|date',
            'status' => 'sometimes|in:active,closed,draft',
            'skills_required' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $job->update($request->only([
            'title', 'description', 'requirements', 'responsibilities',
            'location', 'employment_type', 'experience_level', 'category_id',
            'salary_min', 'salary_max', 'deadline', 'status', 'benefits'
        ]));

        return response()->json([
            'success' => true,
            'message' => 'Job updated successfully.',
            'data' => $job->load(['company', 'category'])
        ]);
    }

    public function deleteJob(Request $request, $id)
    {
        $company = $request->user()->company;
        $job = Job::where('company_id', $company->id)->findOrFail($id);
        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully.'
        ]);
    }

    public function jobApplicants(Request $request, $jobId)
    {
        $company = $request->user()->company;
        $job = Job::where('company_id', $company->id)->findOrFail($jobId);

        $applicants = Application::with(['user'])
            ->where('job_id', $jobId)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $applicants
        ]);
    }

    public function updateApplicationStatus(Request $request, $id)
    {
        $company = $request->user()->company;

        $application = Application::whereHas('job', fn($q) => $q->where('company_id', $company->id))
            ->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,under_review,interview,accepted,rejected',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $application->update([
            'status' => $request->status,
            'notes' => $request->notes,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        // Notify applicant
        Notification::create([
            'user_id' => $application->user_id,
            'title' => 'Application Status Updated',
            'message' => "Your application for {$application->job->title} has been updated to: {$request->status}",
            'type' => 'application_status',
            'data' => json_encode(['application_id' => $application->id]),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Application status updated.',
            'data' => $application
        ]);
    }

    public function updateCompanyProfile(Request $request)
    {
        $company = $request->user()->company;

        if (!$company) {
            return response()->json(['success' => false, 'message' => 'Company profile not found.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'company_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:255',
            'website' => 'nullable|url|max:255',
            'company_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'founded_year' => 'nullable|integer|min:1800|max:' . date('Y'),
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $company->update($request->only([
            'company_name', 'description', 'industry', 'website',
            'company_phone', 'address', 'city', 'country', 'company_size', 'founded_year'
        ]));

        return response()->json([
            'success' => true,
            'message' => 'Company profile updated.',
            'data' => $company
        ]);
    }
}
