
'use client';

import type { ReviewableField } from '@/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import Image from 'next/image';
import type { FC } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';

interface ImageReviewProps {
  fieldData: ReviewableField;
  selectedValue: string;
  onChange: (value: string) => void;
}

const ImageReview: FC<ImageReviewProps> = ({
  fieldData,
  selectedValue,
  onChange,
}) => {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <h3 className="font-semibold mb-2">Current Value</h3>
        <Card className="flex items-center justify-center p-2 min-h-[150px] border-0 shadow-none">
          {fieldData.current ? (
            <Dialog>
              <DialogTrigger asChild>
                <Image
                  src={fieldData.current}
                  alt="Current Provider Image"
                  width={150}
                  height={150}
                  className="rounded-md object-cover cursor-pointer"
                  data-ai-hint="medical professional"
                />
              </DialogTrigger>
              <DialogContent className="max-w-xl">
                <Image
                  src={fieldData.current}
                  alt="Current Provider Image"
                  width={500}
                  height={500}
                  className="rounded-md object-contain w-full h-full"
                />
              </DialogContent>
            </Dialog>
          ) : (
            <p className="text-muted-foreground text-sm">No current image.</p>
          )}
        </Card>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Proposed Updates</h3>
        <RadioGroup value={selectedValue} onValueChange={onChange}>
          <div className="space-y-4">
            <Card className="p-4 flex items-center border-0 shadow-none">
              <RadioGroupItem value="no-change" id="no-change-image" />
              <Label htmlFor="no-change-image" className="ml-3 cursor-pointer">
                No changes
              </Label>
            </Card>

            {fieldData.proposed_updates.map((update, index) => (
              <Card key={index} className="p-4 border-0 shadow-none">
                <div className="flex items-start gap-4">
                  <div className="flex items-center h-full">
                    <RadioGroupItem
                      value={String(index)}
                      id={`image-update-${index}`}
                    />
                  </div>
                  <Label
                    htmlFor={`image-update-${index}`}
                    className="flex-1 flex gap-4 items-start cursor-pointer"
                  >
                    <Dialog>
                      <DialogTrigger asChild onClick={(e) => e.preventDefault()}>
                        <Image
                          src={update.value}
                          alt={`Proposed image ${index + 1}`}
                          width={100}
                          height={100}
                          className="rounded-md object-cover cursor-pointer"
                          data-ai-hint="medical professional"
                        />
                      </DialogTrigger>
                      <DialogContent className="max-w-xl">
                         <Image
                          src={update.value}
                          alt={`Proposed image ${index + 1}`}
                          width={500}
                          height={500}
                          className="rounded-md object-contain w-full h-full"
                        />
                      </DialogContent>
                    </Dialog>
                    <div className="text-xs text-muted-foreground font-normal">
                        <p>
                          <strong>Confidence:</strong> {update.confidence_score}
                        </p>
                        <p>
                          <strong>Source:</strong> {update.source}
                        </p>
                        {update.rationale && <p className="mt-1">
                          <strong>Rationale:</strong> {update.rationale}
                        </p>}
                    </div>
                  </Label>
                </div>
              </Card>
            ))}
          </div>
        </RadioGroup>
      </div>
    </div>
  );
};

export default ImageReview;
