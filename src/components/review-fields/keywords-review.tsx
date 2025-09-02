
import type { SearchableKeywordItem } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import type { FC } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface KeywordsReviewProps {
  fieldData: SearchableKeywordItem;
  onToggle: (updateIndex: number) => void;
  onSelectAll: (select: boolean) => void;
}

const KeywordsReview: FC<KeywordsReviewProps> = ({
  fieldData,
  onToggle,
  onSelectAll,
}) => {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2 gap-2">
        <h3 className="font-semibold">Proposed Keywords</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onSelectAll(true)}>
            Select All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelectAll(false)}
          >
            Deselect All
          </Button>
        </div>
      </div>
      <Card className="p-4 border-0 shadow-none">
        {fieldData.current && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">
              Current Keywords
            </h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{fieldData.current}</Badge>
            </div>
            <hr className="my-4" />
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {fieldData.proposed_updates.map((update, index) => (
            <Card key={index} className="p-3 border-0 shadow-none bg-secondary/50">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`keyword-update-${index}-${Math.random()}`}
                  checked={update.selected}
                  onCheckedChange={() => onToggle(index)}
                />
                <Label
                  htmlFor={`keyword-update-${index}-${Math.random()}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  {update.value}
                </Label>
              </div>
              {(update.confidence_score || update.source || update.rationale) && (
                <div className="mt-2 text-xs text-muted-foreground border-t pt-2">
                    {update.confidence_score && <p><strong>Confidence:</strong> {update.confidence_score}</p>}
                    {update.source && <p><strong>Source:</strong> {Array.isArray(update.source) ? update.source.join(', ') : update.source}</p>}
                    {update.rationale && <p className="mt-1"><strong>Rationale:</strong> {update.rationale}</p>}
                 </div>
              )}
            </Card>
          ))}
        </div>
        {fieldData.proposed_updates.length === 0 && (
          <p className="text-muted-foreground text-sm">
            No keyword updates proposed.
          </p>
        )}
      </Card>
    </div>
  );
};

export default KeywordsReview;
