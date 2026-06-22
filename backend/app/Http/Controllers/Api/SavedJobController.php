<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SavedJobController extends Controller
{
    public function index(Request $request)
    {
        $savedJobs = $request->user()
            ->savedJobs()
            ->with(['company', 'category'])
            ->active()
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $savedJobs
        ]);
    }

    public function toggle(Request $request, $jobId)
    {
        $job = Job::findOrFail($jobId);
        $user = $request->user();

        $saved = DB::table('saved_jobs')
            ->where('user_id', $user->id)
            ->where('job_id', $jobId)
            ->first();

        if ($saved) {
            DB::table('saved_jobs')
                ->where('user_id', $user->id)
                ->where('job_id', $jobId)
                ->delete();

            return response()->json([
                'success' => true,
                'message' => 'Job removed from saved list.',
                'saved' => false
            ]);
        } else {
            DB::table('saved_jobs')->insert([
                'user_id' => $user->id,
                'job_id' => $jobId,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Job saved successfully.',
                'saved' => true
            ]);
        }
    }
}
