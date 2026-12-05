import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Mail, User, Eye, EyeOff } from 'lucide-react';
import { BiometricAuthSection } from '@/components/BiometricAuthSection';
import arcanaLogo from '@/assets/arcana-logo.png';

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        navigate('/');
      }
    };
    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      toast.success('¡Bienvenido a ARCANA!');
    } catch (error: any) {
      toast.error(error.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/`;
      const genericPassword = 'ADN_2025';
      
      const { error } = await supabase.auth.signUp({
        email,
        password: genericPassword,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
          }
        }
      });

      if (error) throw error;
      
      toast.success('¡Registro exitoso! Usa la contraseña "ADN_2025" para iniciar sesión.');
    } catch (error: any) {
      toast.error(error.message || 'Error al crear cuenta');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Por favor ingresa tu email');
      return;
    }

    try {
      const { error } = await supabase
        .from('password_reset_requests')
        .insert([
          {
            user_email: email,
            requested_by: null,
            admin_notified: false
          }
        ]);

      if (error) throw error;

      const { error: notificationError } = await supabase
        .from('system_notifications')
        .insert([
          {
            type: 'password_reset_request',
            title: 'Solicitud de Restablecimiento de Contraseña',
            message: `El usuario ${email} ha solicitado restablecer su contraseña.`,
            recipient_id: null,
            notification_category: 'admin'
          }
        ]);

      if (notificationError) {
        console.error('Error sending admin notification:', notificationError);
      }

      toast.success('Solicitud enviada. El administrador será notificado.');
    } catch (error: any) {
      toast.error('Error al solicitar restablecimiento: ' + error.message);
    }
  };

  return (
    <main className="fixed inset-0 overflow-y-auto bg-primary text-primary-foreground">
      <div className="mx-auto flex min-h-full w-full max-w-7xl items-center justify-center p-4 sm:p-8">
        <section className="w-full max-w-md rounded-lg border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-8" aria-label="Acceso a ARCANA">
          <header className="mb-5 text-center">
            <img src={arcanaLogo} alt="ARCANA" className="mx-auto mb-3 h-16 w-16 rounded-lg border border-border bg-card object-contain p-2" />
            <h1 className="text-2xl font-bold">ARCANA</h1>
            <p className="mt-1 text-sm text-muted-foreground">Ministerio ADN Arca de Noé</p>
          </header>

          <div className="mb-5 grid grid-cols-2 gap-2" role="group" aria-label="Opciones de acceso">
            <Button type="button" variant={!isActive ? 'default' : 'outline'} aria-pressed={!isActive} onClick={() => setIsActive(false)} className="h-11">Iniciar sesión</Button>
            <Button type="button" variant={isActive ? 'default' : 'outline'} aria-pressed={isActive} onClick={() => setIsActive(true)} className="h-11">Registrarse</Button>
          </div>

          <form onSubmit={isActive ? handleSignUp : handleSignIn} className="space-y-4">
            {isActive && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="text-sm font-medium">Nombre completo</label>
                <div className="relative">
                  <Input id="auth-name" type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="h-11 pr-10" />
                  <User className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-sm font-medium">Correo electrónico</label>
              <div className="relative">
                <Input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11 pr-10" />
                <Mail className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            {!isActive && (
              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="text-sm font-medium">Contraseña</label>
                <div className="relative">
                  <Input id="auth-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-11 pr-12" />
                  <Button type="button" variant="ghost" size="icon" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword(!showPassword)} className="absolute right-1 top-0.5 text-muted-foreground">
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
                <Button type="button" variant="link" onClick={handleForgotPassword} className="h-auto min-h-10 w-full whitespace-normal px-0 py-2 text-sm">¿Olvidaste tu contraseña?</Button>
              </div>
            )}
            {isActive && (
              <div className="text-sm text-muted-foreground">
                <p>Contraseña inicial: <strong className="text-foreground">ADN_2025</strong></p>
                <p className="mt-1 text-xs">Deberás cambiarla en tu primer inicio de sesión.</p>
              </div>
            )}
            <Button type="submit" disabled={isLoading} className="h-11 w-full">
              {isLoading ? 'Cargando...' : (isActive ? 'Solicitar registro' : 'Iniciar sesión')}
            </Button>
            {!isActive && <BiometricAuthSection userEmail={email} />}
          </form>

          <footer className="mt-5 border-t border-border pt-3 text-center">
            <Button type="button" variant="ghost" onClick={() => navigate('/')} className="h-auto min-h-10 w-full whitespace-normal text-sm text-muted-foreground">Volver a la pantalla principal</Button>
          </footer>
        </section>
      </div>
    </main>
  );
};

export default Auth;
