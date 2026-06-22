<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Job;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ApplicationController extends Controller
{
    public function index(Request $request)
    {
        $applications = Application::with(['job.company', 'job.category'])
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }

    public function show(Request $request, $id)
    {
        $application = Application::with(['job.company', 'job.category'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $application
        ]);
    }

    public function store(Request $request, $jobId)
    {
        $job = Job::findOrFail($jobId);

        // Check if already applied
        $existing = Application::where('user_id', $request->user()->id)
            ->where('job_id', $jobId)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already applied for this job.'
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'cover_letter' => 'required|string|min:50',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:10240',
            'phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $resumePath = null;
        if ($request->hasFile('resume')) {
            $resumePath = $request->file('resume')->store('resumes', 'public');
        } elseif ($request->user()->resume) {
            $resumePath = $request->user()->resume;
        }

        $application = Application::create([
            'user_id' => $request->user()->id,
            'job_id' => $jobId,
            'cover_letter' => $request->cover_letter,
            'resume' => $resumePath,
            'status' => 'pending',
        ]);

        // Notify employer
        if ($job->company && $job->company->user_id) {
            Notification::create([
                'user_id' => $job->company->user_id,
                'title' => 'New Application Received',
                'message' => "{$request->user()->name} applied for {$job->title}",
                'type' => 'application',
                'data' => json_encode(['application_id' => $application->id, 'job_id' => $jobId]),
            ]);
        }

        ActivityLog::log(
            'job_applied',
            "User {$request->user()->email} applied for job: {$job->title}",
            Application::class,
            $application->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully.',
            'data' => $application->load('job.company')
        ], 201);
    }
}
