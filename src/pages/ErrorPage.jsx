import { useEffect } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import Box from '@mui/material/Box';
import NotFoundPage from './NotFoundPage.jsx';

/** Route errorElement: a crash anywhere below the root shows this instead of a blank page. */
const ErrorPage = () => {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    document.title = 'Oops · Bump Bets';
    if (!notFound) console.error(error);
  }, [error, notFound]);

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto', px: 2, minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {notFound ? (
        <NotFoundPage />
      ) : (
        <NotFoundPage title="Oops, something broke" text="Try going back to the start. Your answers are saved." />
      )}
    </Box>
  );
};

export default ErrorPage;
