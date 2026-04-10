import { useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCode({ value, size = 128, className = '' }: QRCodeProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (!value) {
      setIsLoading(false);
      setError('No value provided');
      return;
    }

    const generateQR = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Use QR Server API - a reliable, free QR code generation service
        const encodedValue = encodeURIComponent(value);
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedValue}&format=png&margin=10&ecc=M`;
        
        // Test if the URL is accessible by creating a new image
        const testImg = new Image();
        testImg.crossOrigin = 'anonymous';
        
        const loadPromise = new Promise<void>((resolve, reject) => {
          const timeoutId = setTimeout(() => {
            reject(new Error('QR code generation timeout'));
          }, 10000);

          testImg.onload = () => {
            clearTimeout(timeoutId);
            setQrUrl(qrApiUrl);
            setIsLoading(false);
            resolve();
          };

          testImg.onerror = () => {
            clearTimeout(timeoutId);
            reject(new Error('Failed to generate QR code'));
          };
        });

        testImg.src = qrApiUrl;
        await loadPromise;

      } catch (err) {
        console.error('Failed to generate QR code:', err);
        setError('QR code generation failed');
        setIsLoading(false);
      }
    };

    generateQR();
  }, [value, size]);

  const handleImageError = () => {
    setError('Failed to load QR code');
    setIsLoading(false);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  if (error) {
    return (
      <div 
        className={`flex flex-col items-center justify-center border border-destructive/20 rounded-md bg-destructive/5 ${className}`}
        style={{ width: size, height: size }}
      >
        <AlertCircle className="h-6 w-6 text-destructive mb-2" />
        <span className="text-xs text-destructive text-center px-2">
          QR code unavailable
        </span>
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div 
          className={`absolute inset-0 flex items-center justify-center border border-border rounded-md bg-muted z-10 ${className}`}
          style={{ width: size, height: size }}
        >
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}
      {qrUrl && (
        <img
          ref={imgRef}
          src={qrUrl}
          alt={`QR code for ${value}`}
          className={`border border-border rounded-md ${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
          style={{ width: size, height: size }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          crossOrigin="anonymous"
        />
      )}
    </div>
  );
}
