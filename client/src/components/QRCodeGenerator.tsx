import { useEffect, useRef, useState } from 'react';
import * as QRCode from 'qrcode';

interface QRCodeGeneratorProps {
  phoneNumber: string;
  businessName?: string;
  size?: number;
}

export function QRCodeGenerator({ phoneNumber, businessName = "Empawa Seller", size = 200 }: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const generateQRCode = async () => {
      setIsLoading(true);
      setError(null);
      setQrDataUrl(null);

      if (!phoneNumber || phoneNumber.trim() === '') {
        setError('Phone number is required');
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      setError(null);

      // Add timeout to prevent hanging
      const timeout = setTimeout(() => {
        setError('QR generation timed out');
        setIsLoading(false);
      }, 5000); // 5 second timeout

      try {
        // Ensure phone number is properly formatted (Ghana format)
        const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
        
        // Better Ghana phone number formatting
        let formattedPhone = cleanPhone;
        if (cleanPhone.startsWith('+233')) {
          formattedPhone = cleanPhone; // Already formatted
        } else if (cleanPhone.startsWith('233')) {
          formattedPhone = `+${cleanPhone}`; // Add + prefix
        } else if (cleanPhone.startsWith('0')) {
          formattedPhone = `+233${cleanPhone.substring(1)}`; // Replace 0 with +233
        } else if (cleanPhone.length >= 9) {
          formattedPhone = `+233${cleanPhone}`; // Assume it's missing +233
        } else {
          throw new Error(`Invalid phone format: ${phoneNumber}`);
        }
        
        // Validate final format (should be +233XXXXXXXXX where X is 9 digits)
        if (!/^\+233\d{9}$/.test(formattedPhone)) {
          throw new Error(`Invalid Ghana phone format: ${formattedPhone}`);
        }
        
        // Create Mobile Money payment data - use tel: protocol for universal compatibility
        const paymentData = `tel:${formattedPhone}`;
        
        console.log(`QR: Original: ${phoneNumber}, Formatted: ${formattedPhone}`);
        
        // Generate QR code as data URL instead of canvas (more reliable)
        const qrDataUrl = await Promise.race([
          QRCode.toDataURL(paymentData, {
            width: size,
            margin: 1,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            },
            errorCorrectionLevel: 'L'
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Generation timeout')), 4000)
          )
        ]) as string;
        
        clearTimeout(timeout);
        setQrDataUrl(qrDataUrl);
        setIsLoading(false);
      } catch (err) {
        clearTimeout(timeout);
        console.error('Error generating QR code:', err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`QR generation failed: ${errorMessage}`);
        setIsLoading(false);
      }
    };

    // Debounce QR generation to prevent rapid regeneration
    const debounceTimer = setTimeout(generateQRCode, 500); // Increased delay for canvas readiness
    return () => clearTimeout(debounceTimer);
  }, [phoneNumber, size]);

  if (isLoading) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-100 rounded-lg"
        style={{ width: size, height: size }}
      >
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Generating QR Code...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="flex items-center justify-center bg-red-50 rounded-lg border-2 border-red-200"
        style={{ width: size, height: size }}
      >
        <div className="text-center p-4">
          <p className="text-sm text-red-600">{error}</p>
          <p className="text-xs text-red-500 mt-1">Please try again</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {qrDataUrl ? (
        <img
          src={qrDataUrl}
          alt="Payment QR Code"
          className="rounded-lg border-2 border-gray-200 bg-white"
          style={{ width: size, height: size }}
        />
      ) : (
        <div 
          className="rounded-lg border-2 border-gray-200 bg-gray-100 flex items-center justify-center"
          style={{ width: size, height: size }}
        >
          <p className="text-gray-500 text-sm">Loading QR...</p>
        </div>
      )}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div className="mt-2 text-center">
        <p className="text-xs text-gray-500">Mobile Money Compatible</p>
        <p className="text-xs text-gray-400">MTN MoMo • Vodafone Cash</p>
      </div>
    </div>
  );
}