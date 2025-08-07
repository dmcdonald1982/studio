import type { SearchableKeywordItem } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import type { FC } from 'react';
import { Badge } from '../ui/badge';

interface KeywordsReviewProps {
  fieldData: SearchableKeywordItem;
  onToggle: (updateIndex: number) => void;
}

const KeywordsReview: FC<KeywordsReviewProps> = ({ fieldData, onToggle }) => {
  return (
    <div>
      <h3 className="font-semibold mb-2">Proposed Keywords</h3>
      <Card className="p-4">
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {fieldData.proposed_updates.map((update, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Checkbox
                id={`keyword-update-${index}`}
                checked={update.selected}
                onCheckedChange={() => onToggle(index)}
              />
              <Label
                htmlFor={`keyword-update-${index}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {update.value}
              </Label>
            </div>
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
