
import { Redirect, Route, Switch, useHistory } from 'react-router-dom';
import './App.css';
import { Footer } from './headerAndFooter/Footer';
import { Navbar } from './headerAndFooter/Navbar';
import HomePage from './HomePageContent/HomePage';
import { SearchBooksPage } from './SearchBooksPageContent/SearchBooksPage';
import { BookCheckoutPage } from './BookCheckoutPageContents/BookCheckoutPage';

import { auth0Config } from './lib/auth0Config';
import LoginPage from './Auth/LoginPage';
import { Auth0Provider, withAuthenticationRequired } from '@auth0/auth0-react';
import { ReviewListPage } from './ReviewList/ReviewListPage';
import { ShelfPage } from './ShelfPage/ShelfPage';
import { MessagesPage } from './MessagePageContent/MessagePage';
import { ManageLibraryPage } from './ManageLibraryPage/ManageLibraryPage';
import { PaymentPage } from './PaymentPage/PaymentPage';


// Auth0 Provider component to handle authentication this wraps around the App component
//Cloud based authentication provider
const Auth0ProviderWithHistory = ({ children }: { children: React.ReactNode }) => {
  const history = useHistory();
  console.info("Redirect URI: ", auth0Config.redirectUri)

  const onRedirectCallback = (appState: any) => {
    history.push(appState?.returnTo || "/");
  };

  return (
    <Auth0Provider
      domain={auth0Config.issuer}
      clientId={auth0Config.clientId}
      
      authorizationParams={{
        redirect_uri: auth0Config.redirectUri,
        audience: auth0Config.audience,
        scope: auth0Config.scope,
      }}
      onRedirectCallback={onRedirectCallback}
    >
      {children}
    </Auth0Provider>
  );
};

const SecureRoute = ({ component, path, ...args }: { component: React.ComponentType<any>, path: string }) => (
  <Route path={path} component={withAuthenticationRequired(component)} {...args} />
);

function App() {
  return (
    <div className='d-flex flex-column min-vh-100'>
      <Auth0ProviderWithHistory>
        <Navbar />
        {/* <HomePage /> */}
        <div className='flex-grow-1'>
          <Switch>
            <Route path='/login' render={() => <LoginPage />} />
            <Route path='/' exact>
              <Redirect to='/home' />
            </Route>
            <Route path='/home' component={HomePage} />
            <Route path='/search' component={SearchBooksPage} />
            <Route path='/checkout/:bookId' component={BookCheckoutPage} />
            <Route path='/reviewlist/:bookId'>
              <ReviewListPage />
            </Route>
            {/*Only authenticated users can access the shelf page*/}
             <SecureRoute path='/shelf' component={ShelfPage} />
             <SecureRoute path='/messages' component={MessagesPage} />
            <SecureRoute path='/admin' component={ManageLibraryPage} />
            <SecureRoute path='/fees' component={PaymentPage} />
          </Switch>
        </div>
        <Footer />
      </Auth0ProviderWithHistory>
    </div>
  );
}

export default App;
