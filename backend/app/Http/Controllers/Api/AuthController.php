<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Company;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:seeker,employer',
            // Company fields (required if role is employer)
            'company_name' => 'required_if:role,employer|string|max:255',
            'company_email' => 'required_if:role,employer|email|unique:companies,company_email',
            'company_phone' => 'nullable|string|max:20',
            'industry' => 'nullable|string|max:255',
            'website' => 'nullable|url|max:255',
            'tpin' => 'nullable|string|max:50',
            'registration_certificate' => 'required_if:role,employer|file|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'status' => 'active',
        ]);

        // If employer, create company profile
        if ($request->role === 'employer') {
            $certificatePath = null;
            if ($request->hasFile('registration_certificate')) {
                $certificatePath = $request->file('registration_certificate')
                    ->store('certificates', 'public');
            }

            Company::create([
                'user_id' => $user->id,
                'company_name' => $request->company_name,
                'company_email' => $request->company_email,
                'company_phone' => $request->company_phone,
                'industry' => $request->industry,
                'website' => $request->website,
                'tpin' => $request->tpin,
                'registration_certificate' => $certificatePath,
                'approval_status' => 'pending',
            ]);
        }

        // Log activity
        ActivityLog::log(
            'user_registered',
            "New {$request->role} registered: {$user->email}",
            User::class,
            $user->id
        );

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => $request->role === 'employer' 
                ? 'Registration successful. Your company profile is pending approval.' 
                : 'Registration successful.',
            'data' => [
                'user' => $user->load('company'),
                'token' => $token,
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($user->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Your account has been suspended. Please contact support.'
            ], 403);
        }

        // Check if employer's company is approved
        if ($user->isEmployer() && $user->company && !$user->company->isApproved()) {
            $message = $user->company->isPending() 
                ? 'Your company profile is pending approval.' 
                : 'Your company profile has been rejected.';
            
            return response()->json([
                'success' => false,
                'message' => $message,
                'company_status' => $user->company->approval_status
            ], 403);
        }

        // Log activity
        ActivityLog::log(
            'user_login',
            "User logged in: {$user->email}",
            User::class,
            $user->id
        );

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'user' => $user->load('company'),
                'token' => $token,
            ]
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        ActivityLog::log(
            'user_logout',
            "User logged out: {$request->user()->email}",
            User::class,
            $request->user()->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()->load('company')
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'phone' => 'nullable|string|max:20',
            'bio' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'skills' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $user->update($request->only(['name', 'phone', 'bio', 'location', 'skills']));

        // Calculate profile completion
        $completion = $this->calculateProfileCompletion($user);
        $user->update(['profile_completion' => $completion]);

        ActivityLog::log(
            'profile_updated',
            "User updated profile: {$user->email}",
            User::class,
            $user->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $user
        ]);
    }

    public function uploadResume(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'resume' => 'required|file|mimes:pdf,doc,docx|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Delete old resume if exists
        if ($user->resume) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($user->resume);
        }

        $path = $request->file('resume')->store('resumes', 'public');
        $user->update(['resume' => $path]);

        $completion = $this->calculateProfileCompletion($user);
        $user->update(['profile_completion' => $completion]);

        return response()->json([
            'success' => true,
            'message' => 'Resume uploaded successfully.',
            'data' => ['resume' => $path, 'resume_url' => asset('storage/' . $path)]
        ]);
    }

    private function calculateProfileCompletion($user)    {
        $fields = ['name', 'email', 'phone', 'bio', 'location', 'avatar', 'resume', 'skills'];
        $filled = 0;

        foreach ($fields as $field) {
            if (!empty($user->$field)) {
                $filled++;
            }
        }

        return round(($filled / count($fields)) * 100);
    }
}
