import type { ProviderWithSelections } from '@/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import ImageReview from './review-fields/image-review';
import StatementReview from './review-fields/statement-review';
import KeywordsReview from './review-fields/keywords-review';
import { Image, FileText, Tags } from 'lucide-react';
import type { FC } from 'react';

interface ProviderCardProps {
  provider: ProviderWithSelections;
  onSelectionChange: (
    providerId: string,
    field: 'imageUrl' | 'professionalStatement',
    value: string
  ) => void;
  onKeywordToggle: (
    providerId: string,
    keywordGroupIndex: number,
    updateIndex: number
  ) => void;
  onKeywordSelectAll: (
    providerId: string,
    keywordGroupIndex: number,
    select: boolean
  ) => void;
}

const ProviderCard: FC<ProviderCardProps> = ({
  provider,
  onSelectionChange,
  onKeywordToggle,
  onKeywordSelectAll,
}) => {
  return (
    <Card className="overflow-hidden shadow-md">
      <CardHeader className="bg-card-foreground/5">
        <CardTitle className="text-xl">
          {provider.first_name} {provider.last_name}
        </CardTitle>
        <CardDescription>Provider ID: {provider.provider_id}</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Accordion type="multiple" className="w-full">
          {provider.data_for_review.image_url && (
            <AccordionItem value="image_url">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-accent/20">
                <div className="flex items-center gap-3">
                  <Image className="w-5 h-5 text-accent" />
                  Profile Image
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-6 bg-background">
                <ImageReview
                  fieldData={provider.data_for_review.image_url}
                  selectedValue={provider.selections.imageUrl}
                  onChange={(value) =>
                    onSelectionChange(provider.provider_id, 'imageUrl', value)
                  }
                />
              </AccordionContent>
            </AccordionItem>
          )}

          {provider.data_for_review.professional_statement && (
            <AccordionItem value="professional_statement">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-accent/20">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-accent" />
                  Professional Statement
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-6 bg-background">
                <StatementReview
                  fieldData={provider.data_for_review.professional_statement}
                  selectedValue={provider.selections.professionalStatement}
                  onChange={(value) =>
                    onSelectionChange(
                      provider.provider_id,
                      'professionalStatement',
                      value
                    )
                  }
                />
              </AccordionContent>
            </AccordionItem>
          )}

          {provider.data_for_review.searchable_keywords?.length > 0 && (
            <AccordionItem value="searchable_keywords">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-accent/20">
                <div className="flex items-center gap-3">
                  <Tags className="w-5 h-5 text-accent" />
                  Searchable Keywords
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-6 bg-background">
                {provider.data_for_review.searchable_keywords.map(
                  (keywordGroup, groupIndex) => (
                    <KeywordsReview
                      key={groupIndex}
                      fieldData={keywordGroup}
                      onToggle={(updateIndex) =>
                        onKeywordToggle(
                          provider.provider_id,
                          groupIndex,
                          updateIndex
                        )
                      }
                      onSelectAll={(select) =>
                        onKeywordSelectAll(
                          provider.provider_id,
                          groupIndex,
                          select
                        )
                      }
                    />
                  )
                )}
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default ProviderCard;
