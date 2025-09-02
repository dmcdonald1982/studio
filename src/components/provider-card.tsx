
'use client';

import type { Filters, ProviderWithSelections } from '@/types';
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
import {
  Image,
  FileText,
  Tags,
  CheckCircle2,
} from 'lucide-react';
import type { FC } from 'react';
import { useState, useMemo, useEffect } from 'react';
import { Badge } from './ui/badge';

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
  filters: Filters;
  isUpdated: boolean;
  isExpanded?: boolean;
}

const DataFieldIndicator: FC<{ isUpdated: boolean }> = ({ isUpdated }) => (
  <Badge
    variant={isUpdated ? 'default' : 'secondary'}
    className={`border text-xs ${
      isUpdated
        ? 'bg-primary text-primary-foreground'
        : ''
    }`}
  >
    {isUpdated ? 'Updated' : 'No Changes'}
  </Badge>
);

const ProviderCard: FC<ProviderCardProps> = ({
  provider,
  onSelectionChange,
  onKeywordToggle,
  onKeywordSelectAll,
  filters,
  isUpdated,
  isExpanded,
}) => {
  const [openSections, setOpenSections] = useState<string[]>([]);

  const isImageUrlUpdated = provider.selections.imageUrl !== 'no-change';
  const isProfessionalStatementUpdated = provider.selections.professionalStatement !== 'no-change';
  const isKeywordsUpdated = provider.data_for_review.searchable_keywords.some(
    (group) => group.proposed_updates.some((update) => update.selected)
  );

  const availableSections = useMemo(() => {
    const sections: string[] = [];

    const hasImageUrl = provider.data_for_review.image_url?.current || (provider.data_for_review.image_url?.proposed_updates?.length ?? 0) > 0;
    if (!filters.hideProfileImage && hasImageUrl) {
      if ((!filters.hideUpdated || !isImageUrlUpdated) && (!filters.hideUnchanged || isImageUrlUpdated)) {
          sections.push('image_url');
      }
    }

    const hasStatement = provider.data_for_review.professional_statement?.current || (provider.data_for_review.professional_statement?.proposed_updates?.length ?? 0) > 0;
    if (!filters.hideProfessionalStatement && hasStatement) {
      if ((!filters.hideUpdated || !isProfessionalStatementUpdated) && (!filters.hideUnchanged || isProfessionalStatementUpdated)) {
          sections.push('professional_statement');
      }
    }
    
    const hasKeywords = (provider.data_for_review.searchable_keywords?.length ?? 0) > 0;
    if (!filters.hideSearchableKeywords && hasKeywords) {
      if ((!filters.hideUpdated || !isKeywordsUpdated) && (!filters.hideUnchanged || isKeywordsUpdated)) {
          sections.push('searchable_keywords');
      }
    }

    return sections;
  }, [provider, filters, isImageUrlUpdated, isProfessionalStatementUpdated, isKeywordsUpdated]);

  useEffect(() => {
    // This effect now only runs when the global `isExpanded` prop changes.
    // It will not run on every re-render of the card.
    if (isExpanded === true) {
      setOpenSections(availableSections);
    } else if (isExpanded === false) {
      setOpenSections([]);
    }
  }, [isExpanded]);


  useEffect(() => {
    // This effect ensures that if a filter removes a section that was open,
    // the `openSections` state is cleaned up to avoid inconsistencies.
    setOpenSections((currentOpenSections) =>
      currentOpenSections.filter((section) =>
        availableSections.includes(section)
      )
    );
  }, [availableSections]);


  const areAllSectionsOpen =
    openSections.length === availableSections.length &&
    availableSections.length > 0;

  const toggleExpandCollapseAll = () => {
    if (areAllSectionsOpen) {
      setOpenSections([]);
    } else {
      setOpenSections(availableSections);
    }
  };
  
  if (availableSections.length === 0) {
    return null;
  }

  return (
    <Card className="overflow-hidden shadow-none border">
      <CardHeader 
        className="bg-card flex flex-col md:flex-row md:items-center md:justify-between gap-4 cursor-pointer hover:bg-secondary/50"
        onClick={toggleExpandCollapseAll}
      >
        <div>
          <div className="flex items-center gap-3">
            <CardTitle className="text-xl">
              {[provider.last_name, ', ', provider.first_name, provider.middle_name ? ` ${provider.middle_name}` : ''].join('')}
            </CardTitle>
            {isUpdated && (
              <Badge variant="secondary" className="gap-1.5 pl-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                Updated
              </Badge>
            )}
          </div>
          <CardDescription>NPI: {provider.provider_id}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Accordion
          type="multiple"
          className="w-full"
          value={openSections}
          onValueChange={setOpenSections}
        >
          {availableSections.includes('image_url') && (
            <AccordionItem value="image_url" className="border-b-0">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-secondary/50 data-[state=open]:bg-secondary/50 border-b">
                <div className="flex items-center gap-3">
                  <Image className="w-5 h-5" />
                  Profile Image
                </div>
                <DataFieldIndicator isUpdated={isImageUrlUpdated} />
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

          {availableSections.includes('professional_statement') && (
              <AccordionItem
                value="professional_statement"
                className="border-b-0"
              >
                <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-secondary/50 data-[state=open]:bg-secondary/50 border-b">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5" />
                    Professional Statement
                  </div>
                  <DataFieldIndicator isUpdated={isProfessionalStatementUpdated} />
                </AccordionTrigger>
                <AccordionContent className="p-6 bg-background">
                  <StatementReview
                    fieldData={
                      provider.data_for_review.professional_statement
                    }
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

          {availableSections.includes('searchable_keywords') && (
              <AccordionItem
                value="searchable_keywords"
                className="border-b-0"
              >
                <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:bg-secondary/50 data-[state=open]:bg-secondary/50 border-b">
                  <div className="flex items-center gap-3">
                    <Tags className="w-5 h-5" />
                    Searchable Keywords
                  </div>
                  <DataFieldIndicator isUpdated={isKeywordsUpdated} />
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
