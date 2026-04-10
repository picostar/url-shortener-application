import { useState } from 'react';
import { Copy, Loader2, Link2, CheckCircle, QrCode, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useShortenUrl } from '../hooks/useQueries';
import { QRCode } from './QRCode';

export function UrlShortener() {
  const [longUrl, setLongUrl] = useState('');
  const [generatedShortCode, setGeneratedShortCode] = useState('');

  const shortenMutation = useShortenUrl();

  const handleShorten = async () => {
    if (!longUrl.trim()) {
      toast.error('Please enter a URL to shorten');
      return;
    }

    // Basic URL validation
    try {
      new URL(longUrl);
    } catch {
      toast.error('Please enter a valid URL (include http:// or https://)');
      return;
    }

    try {
      const code = await shortenMutation.mutateAsync(longUrl);
      setGeneratedShortCode(code);
      toast.success('URL shortened successfully!');
    } catch (error) {
      toast.error('Failed to shorten URL. Please try again.');
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleDownloadQR = async () => {
    if (!shortUrl) return;

    try {
      // Create a download link for the QR code using the same API
      const encodedValue = encodeURIComponent(shortUrl);
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedValue}&format=png&margin=10&ecc=M`;
      
      // Create a temporary link to download the QR code
      const link = document.createElement('a');
      link.href = qrApiUrl;
      link.download = `qr-code-${generatedShortCode}.png`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('QR code download started!');
    } catch (error) {
      toast.error('Failed to download QR code');
    }
  };

  const shortUrl = generatedShortCode ? `${window.location.origin}/${generatedShortCode}` : '';

  return (
    <div className="space-y-8">
      {/* URL Shortening Section */}
      <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <CardTitle className="flex items-center justify-center gap-2 text-xl">
            <Link2 className="h-5 w-5 text-primary" />
            Shorten URL
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="long-url" className="text-sm font-medium">
              Enter your long URL
            </Label>
            <div className="flex gap-2">
              <Input
                id="long-url"
                type="url"
                placeholder="https://example.com/very/long/url/path"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleShorten()}
              />
              <Button 
                onClick={handleShorten} 
                disabled={shortenMutation.isPending || !longUrl.trim()}
                className="px-6"
              >
                {shortenMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Shorten'
                )}
              </Button>
            </div>
          </div>

          {shortUrl && (
            <div className="space-y-4 p-4 bg-accent/10 rounded-lg border border-accent/20">
              <div className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Your shortened URL:
              </div>
              
              <div className="flex items-center gap-2">
                <Input
                  value={shortUrl}
                  readOnly
                  className="flex-1 bg-background font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleCopy(shortUrl)}
                  className="shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
                  <QrCode className="h-4 w-4 text-primary" />
                  QR Code for easy sharing:
                </div>
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-shrink-0">
                    <QRCode 
                      value={shortUrl} 
                      size={120}
                      className="qr-canvas"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-2 min-w-0">
                    <p className="text-sm text-muted-foreground">
                      Scan this QR code with any camera or QR scanner to access your shortened URL instantly.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadQR}
                        className="flex items-center gap-2"
                      >
                        <Download className="h-3 w-3" />
                        Download QR
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(shortUrl)}
                        className="flex items-center gap-2"
                      >
                        <Copy className="h-3 w-3" />
                        Copy URL
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
