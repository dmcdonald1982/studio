import type { ReviewableField } from '@/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { FC } from 'react';

interface StatementReviewProps {
  fieldData: ReviewableField;
  selectedValue: string;
  onChange: (value: string) => void;
}

const StatementReview: FC<StatementReviewProps> = ({
  fieldData,
  selectedValue,
  onChange,
}) => {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <h3 className="font-semibold mb-2">Current Value</h3>
        <Card className="p-4 min-h-[150px] text-sm prose max-w-none">
          {fieldData.current ? (
            <div dangerouslySetInnerHTML={{ __html: fieldData.current }} />
          ) : (
            <p className="text-muted-foreground">
              No current professional statement.
            </p>
          )}
        </Card>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Proposed Updates</h3>
        <RadioGroup value={selectedValue} onValueChange={onChange}>
          <div className="space-y-4">
            <Card className="p-4 flex items-center">
              <RadioGroupItem value="no-change" id="no-change-statement" />
              <Label
                htmlFor="no-change-statement"
                className="ml-3 cursor-pointer"
              >
                No changes
              </Label>
            </Card>

            {fieldData.proposed_updates.map((update, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start gap-3">
                  <RadioGroupItem
                    value={String(index)}
                    id={`statement-update-${index}`}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor={`statement-update-${index}`}
                      className="cursor-pointer text-sm font-normal prose max-w-none"
                    >
                      <div
                        dangerouslySetInnerHTML={{ __html: update.value }}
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

export default StatementReview;
