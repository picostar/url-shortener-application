import { createFileRoute, redirect } from '@tanstack/react-router';
import { useGetOriginalUrl } from '../hooks/useQueries';
import { useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/$shortCode')({
  component: ShortCodeRedirect,
});

function ShortCodeRedirect() {
  const { shortCode } = Route.useParams();
  const { data: originalUrl, isLoading, error } = useGetOriginalUrl(shortCode);

  useEffect(() => {
    if (originalUrl) {
      // Redirect to the original URL
      window.location.href = originalUrl;
    }
  }, [originalUrl]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <h2 className="text-lg font-semibold mb-2">Redirecting...</h2>
            <p className="text-sm text-muted-foreground text-center">
              Looking up your URL and redirecting you now.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <AlertCircle className="h-8 w-8 text-destructive mb-4" />
            <h2 className="text-lg font-semibold mb-2">Short URL Not Found</h2>
            <p className="text-sm text-muted-foreground text-center mb-4">
              The short code "{shortCode}" doesn't exist or may have expired.
            </p>
            <Button 
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // This shouldn't render since we redirect immediately when originalUrl is available
  return null;
}
