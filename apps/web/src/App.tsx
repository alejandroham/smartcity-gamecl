import { Redirect, Route, Switch } from 'wouter';
import { messageFor } from './api/messages';
import { AccountScreen } from './screens/account';
import { HomeScreen } from './screens/home';
import { LoginScreen } from './screens/login';
import { OnboardingScreen } from './screens/onboarding';
import { PrivacyScreen } from './screens/privacy';
import { SessionProvider, useSession } from './session/session';
import { Button, ButtonLink, ErrorMessage, Screen } from './ui/ui';

export function App() {
  return (
    <SessionProvider>
      <Switch>
        <Route path="/privacidad" component={PrivacyScreen} />
        <Route component={SessionRoutes} />
      </Switch>
    </SessionProvider>
  );
}

/** Rutas que dependen de quién usa la app. */
function SessionRoutes() {
  const { state, reload } = useSession();
  if (state.status === 'loading') {
    return (
      <Screen title="smartcity-gamecl">
        <p role="status">Cargando…</p>
      </Screen>
    );
  }
  if (state.status === 'error') {
    return (
      <Screen title="No pudimos cargar la app">
        <ErrorMessage>{messageFor(state.error)}</ErrorMessage>
        <Button onClick={() => void reload()}>Reintentar</Button>
      </Screen>
    );
  }
  return state.status === 'anonymous' ? <AnonymousRoutes /> : <SignedInRoutes />;
}

function AnonymousRoutes() {
  return (
    <Switch>
      <Route path="/">
        <HomeScreen state={{ status: 'anonymous' }} />
      </Route>
      <Route path="/ingresar" component={LoginScreen} />
      <Route path="/registro">
        <Redirect to="/ingresar" replace />
      </Route>
      <Route path="/cuenta">
        <Redirect to="/" replace />
      </Route>
      <Route component={NotFoundScreen} />
    </Switch>
  );
}

function SignedInRoutes() {
  const { state } = useSession();
  if (state.status !== 'signedIn') return null;
  const { me } = state;
  return (
    <Switch>
      <Route path="/">{me.needsOnboarding ? <Redirect to="/registro" replace /> : <HomeScreen state={state} />}</Route>
      <Route path="/registro">{me.needsOnboarding ? <OnboardingScreen me={me} /> : <Redirect to="/" replace />}</Route>
      <Route path="/ingresar">
        {/* Directo al destino: wouter reutiliza un Redirect encadenado y el segundo no navega. */}
        <Redirect to={me.needsOnboarding ? '/registro' : '/'} replace />
      </Route>
      <Route path="/cuenta">
        <AccountScreen me={me} />
      </Route>
      <Route component={NotFoundScreen} />
    </Switch>
  );
}

function NotFoundScreen() {
  return (
    <Screen title="Página no encontrada">
      <ButtonLink href="/">Volver al inicio</ButtonLink>
    </Screen>
  );
}
