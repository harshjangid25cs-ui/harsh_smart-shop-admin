import { useState } from 'react';
import { Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Login({ onLogin, appName }: { onLogin: () => void; appName: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    setErrorMsg('');
    
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        
        if (error) throw error;
        
        // Auto-create a seller profile for this single-tenant app
        if (data.user) {
          const { error: sellerError } = await supabase.from('sellers').insert({
            user_id: data.user.id,
            store_name: 'My Store',
            store_slug: 'my-store-' + Date.now(),
            status: 'active'
          });
          if (sellerError && sellerError.code !== '42P01') {
            console.error("Failed to create store profile", sellerError);
          }
        }
        
        onLogin();
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) throw error;
        onLogin();
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] p-4 font-sans">
      <div className="w-full max-w-sm rounded-3xl bg-white/70 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl border border-white">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white shadow-lg">
            <Lock size={24} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{isSignUp ? 'Create Account' : 'Admin Login'}</h1>
          <p className="mt-2 text-sm text-gray-500">{isSignUp ? 'Get started with' : 'Sign in to manage'} {appName}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100 text-center">
              {errorMsg}
            </div>
          )}
          
          <div>
            <label className="sr-only" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              placeholder="Email address"
              className="w-full rounded-xl bg-gray-100/80 px-4 py-3 text-sm text-gray-900 placeholder-gray-500 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="sr-only" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              placeholder="Password"
              className="w-full rounded-xl bg-gray-100/80 px-4 py-3 text-sm text-gray-900 placeholder-gray-500 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-black px-4 py-3 text-sm font-medium text-white transition-transform active:scale-[0.98] hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? (isSignUp ? 'Creating...' : 'Signing In...') : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>

          <div className="pt-2 text-center text-sm text-gray-500">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button 
              type="button" 
              onClick={() => setIsSignUp(!isSignUp)} 
              className="text-black hover:underline font-medium"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
