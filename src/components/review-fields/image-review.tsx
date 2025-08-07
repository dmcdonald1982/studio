import type { ReviewableField } from '@/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { FC } from 'react';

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
        <Card className="flex items-center justify-center p-2 min-h-[150px]">
          {fieldData.current ? (
            <Image
              src={fieldData.current}
              alt="Current Provider Image"
              width={150}
              height={150}
              className="rounded-md object-cover"
              data-ai-hint="medical professional"
            />
          ) : (
            <p className="text-muted-foreground text-sm">No current image.</p>
          )}
        </Card>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Proposed Updates</h3>
        <RadioGroup value={selectedValue} onValueChange={onChange}>
          <div className="space-y-4">
            <Card className="p-4 flex items-center">
              <RadioGroupItem value="no-change" id="no-change-image" />
              <Label htmlFor="no-change-image" className="ml-3 cursor-pointer">
                No changes
              </Label>
            </Card>

            {fieldData.proposed_updates.map((update, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start gap-4">
                  <RadioGroupItem
                    value={String(index)}
                    id={`image-update-${index}`}
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor={`image-update-${index}`}
                      className="cursor-pointer"
                    >
                      <Image
                        src={update.value}
                        alt={`Proposed image ${index + 1}`}
                        width={100}
                        height={100}
                        className="rounded-md object-cover"
                         data-ai-hint="medical professional"
                      />
                    </Label>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground">
                          <Info className="w-4 h-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p>
                          <strong>Confidence:</strong>{' '}
                          {update.confidence_score}
                        </p>
                        <p>
                          <strong>Source:</strong> {update.source}
                        </p>
                        <p className="mt-2 text-muted-foreground">
                          {update.rationale}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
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
