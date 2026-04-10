import { useState } from 'react';
import { Copy, ExternalLink, Loader2, Database, Search, Download, BarChart3, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useGetAllMappings } from '../hooks/useQueries';
import { QRCode } from './QRCode';

export function AllMappings() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: mappings, isLoading, error } = useGetAllMappings();

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleOpenUrl = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadJson = () => {
    if (!mappings) return;
    
    const jsonData = mappings.reduce((acc, [shortCode, url, clickCount]) => {
      acc[shortCode] = {
        url,
        clickCount
      };
      return acc;
    }, {} as Record<string, { url: string; clickCount: number }>);

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'url-mappings.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON file downloaded!');
  };

  const handleDownloadQR = async (shortCode: string) => {
    const shortUrl = `${window.location.origin}/${shortCode}`;
    
    try {
      // Create a download link for the QR code using the same API
      const encodedValue = encodeURIComponent(shortUrl);
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedValue}&format=png&margin=10&ecc=M`;
      
      // Create a temporary link to download the QR code
      const link = document.createElement('a');
      link.href = qrApiUrl;
      link.download = `qr-code-${shortCode}.png`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('QR code download started!');
    } catch (error) {
      toast.error('Failed to download QR code');
    }
  };

  const filteredMappings = mappings?.filter(([shortCode, url]) => 
    shortCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    url.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const shortUrl = (shortCode: string) => `${window.location.origin}/${shortCode}`;

  const totalClicks = mappings?.reduce((sum, [, , clickCount]) => sum + clickCount, 0) || 0;

  if (isLoading) {
    return (
      <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-sm text-muted-foreground">Loading URL mappings...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <div className="text-destructive mb-4">Failed to load URL mappings</div>
          <p className="text-sm text-muted-foreground">Please try again later.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Database className="h-5 w-5 text-primary" />
            All URL Mappings
            <div className="flex items-center gap-2 ml-2">
              <Badge variant="secondary">
                {mappings?.length || 0} URLs
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                {totalClicks} clicks
              </Badge>
            </div>
          </CardTitle>
          <Button
            onClick={handleDownloadJson}
            variant="outline"
            size="sm"
            disabled={!mappings || mappings.length === 0}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download JSON
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by short code or URL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Results */}
        {!mappings || mappings.length === 0 ? (
          <div className="text-center py-8">
            <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No URL mappings found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create some shortened URLs to see them here
            </p>
          </div>
        ) : filteredMappings.length === 0 ? (
          <div className="text-center py-8">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No mappings match your search</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try a different search term
            </p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">Short Code</TableHead>
                  <TableHead>Short URL</TableHead>
                  <TableHead>Original URL</TableHead>
                  <TableHead className="w-20 text-center">Clicks</TableHead>
                  <TableHead className="w-32">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMappings.map(([shortCode, originalUrl, clickCount]) => (
                  <TableRow key={shortCode}>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {shortCode}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="text-sm bg-muted px-2 py-1 rounded flex-1 truncate">
                          {shortUrl(shortCode)}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleCopy(shortUrl(shortCode))}
                          className="h-8 w-8 shrink-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm truncate flex-1 max-w-md" title={originalUrl}>
                          {originalUrl}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleCopy(originalUrl)}
                          className="h-8 w-8 shrink-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenUrl(originalUrl)}
                          className="h-8 w-8 shrink-0"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge 
                        variant={clickCount > 0 ? "default" : "secondary"}
                        className="flex items-center gap-1 justify-center min-w-fit"
                      >
                        <BarChart3 className="h-3 w-3" />
                        {clickCount}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenUrl(shortUrl(shortCode))}
                          className="text-xs"
                        >
                          Test
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs flex items-center gap-1"
                            >
                              <QrCode className="h-3 w-3" />
                              QR
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md" data-qr-dialog={shortCode}>
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <QrCode className="h-5 w-5" />
                                QR Code for {shortCode}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col items-center space-y-4">
                              <QRCode 
                                value={shortUrl(shortCode)} 
                                size={200}
                                className="mx-auto"
                              />
                              <div className="text-center space-y-2">
                                <p className="text-sm text-muted-foreground">
                                  Scan to access: {shortUrl(shortCode)}
                                </p>
                                <div className="flex gap-2 justify-center">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDownloadQR(shortCode)}
                                    className="flex items-center gap-2"
                                  >
                                    <Download className="h-3 w-3" />
                                    Download
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(shortUrl(shortCode))}
                                    className="flex items-center gap-2"
                                  >
                                    <Copy className="h-3 w-3" />
                                    Copy URL
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {filteredMappings.length > 0 && (
          <div className="text-sm text-muted-foreground text-center">
            Showing {filteredMappings.length} of {mappings?.length || 0} mappings
            {totalClicks > 0 && ` • ${totalClicks} total clicks`}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
