
'use client';

import Image from 'next/image';
import { useState, type FC } from 'react';
import { ImageOff } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  dialogClassName?: string;
}

const ImageWithFallback: FC<ImageWithFallbackProps> = ({
  src,
  alt,
  width,
  height,
  className,
  dialogClassName
}) => {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-secondary rounded-md',
          className
        )}
        style={{ width, height }}
      >
        <ImageOff className="w-1/2 h-1/2 text-muted-foreground" />
      </div>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Image
          unoptimized
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={cn('cursor-pointer', className)}
          onError={() => setError(true)}
          data-ai-hint="medical professional"
        />
      </DialogTrigger>
      <DialogContent className={dialogClassName}>
        <Image
          unoptimized
          src={src}
          alt={alt}
          width={width * 3}
          height={height * 3}
          className="rounded-md object-contain w-full h-full"
          onError={() => setError(true)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ImageWithFallback;
