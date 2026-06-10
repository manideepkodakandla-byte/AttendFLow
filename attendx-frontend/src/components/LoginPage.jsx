import { GoogleLogin } from '@react-oauth/google';

export default function LoginPage({ onLoginSuccess }) {
  
  const handleGoogleSuccess = (credentialResponse) => {
    // SUCCESS! Pass the RAW Google token directly to App.jsx 
    // so it can send it securely to the Spring Boot bouncer.
    onLoginSuccess(credentialResponse);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex flex-1 bg-indigo-600 p-12 text-white flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-6 shadow-xl">
            <span className="text-indigo-600 font-black text-3xl">A</span>
          </div>
          <h1 className="text-5xl font-black mb-4 tracking-tight">AttendFlow</h1>
          <p className="text-indigo-200 text-xl font-medium max-w-md">
            The smart way to track attendance, manage your semester, and stay ahead of the curve.
          </p>
        </div>
        
        {/* Decorative background circles */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute top-32 -right-32 w-96 h-96 bg-indigo-400 rounded-full blur-3xl opacity-30"></div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white">
        <div className="max-w-md w-full mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Welcome back</h2>
            <p className="text-slate-500 mt-2 font-medium">Please sign in with your university Google account to continue.</p>
          </div>

          <div className="pt-4 pb-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="flex-1 h-px bg-slate-200"></div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Authenticate</span>
              <div className="flex-1 h-px bg-slate-200"></div>
            </div>

            {/* THE GOOGLE BUTTON */}
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => console.log('Login Failed')}
                theme="filled_blue"
                size="large"
                shape="rectangular"
                width="100%"
              />
            </div>
          </div>

          <p className="text-xs text-center text-slate-400 font-medium">
            By signing in, you agree to the AttendFlow Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}