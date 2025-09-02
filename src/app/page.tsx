
'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Provider, ProviderWithSelections, InputSchema } from '@/types';
import AppHeader from '@/components/app-header';
import DataUploader from '@/components/data-uploader';
import ProviderCard from '@/components/provider-card';
import PaginationControls from '@/components/pagination-controls';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { initialData } from '@/lib/initial-data';
import type { Filters } from '@/types';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, ArrowDownAZ, X, ChevronRight, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ToastAction } from "@/components/ui/toast"


export type SortByType = 'name-asc' | 'name-desc';

export default function Home() {
  const [providers, setProviders] = useState<ProviderWithSelections[]>([]);
  const { toast } = useToast();
  const [filters, setFilters] = useState<Filters>({
    hideProfileImage: false,
    hideProfessionalStatement: false,
    hideSearchableKeywords: false,
    hideUnchanged: false,
    hideUpdated: false,
    hideUpdatedProviders: false,
  });
  const [allCardsExpanded, setAllCardsExpanded] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortByType>('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, itemsPerPage]);

  const handleToggleAllCards = () => {
    setAllCardsExpanded((prev) => !prev);
  };

  const handleFilterChange = (filter: keyof Filters) => {
    setFilters((prev) => ({ ...prev, [filter]: !prev[filter] }));
    setCurrentPage(1);
  };
  const handleSortChange = (value: SortByType) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const isProviderUpdated = (provider: ProviderWithSelections): boolean => {
    if (provider.selections.imageUrl !== 'no-change') return true;
    if (provider.selections.professionalStatement !== 'no-change') return true;
    return provider.data_for_review.searchable_keywords.some((group) =>
      group.proposed_updates.some((update) => update.selected)
    );
  };

  const providerHasVisibleContent = (provider: ProviderWithSelections, currentFilters: Filters): boolean => {
    const isImageUrlUpdated = provider.selections.imageUrl !== 'no-change';
    const isProfessionalStatementUpdated = provider.selections.professionalStatement !== 'no-change';
    const isKeywordsUpdated = provider.data_for_review.searchable_keywords.some(
      (group) => group.proposed_updates.some((update) => update.selected)
    );

    const hasImageUrl = provider.data_for_review.image_url?.current || (provider.data_for_review.image_url?.proposed_updates?.length ?? 0) > 0;
    if (!currentFilters.hideProfileImage && hasImageUrl) {
      if ((!currentFilters.hideUpdated || !isImageUrlUpdated) && (!currentFilters.hideUnchanged || isImageUrlUpdated)) {
        return true;
      }
    }
  
    const hasStatement = provider.data_for_review.professional_statement?.current || (provider.data_for_review.professional_statement?.proposed_updates?.length ?? 0) > 0;
    if (!currentFilters.hideProfessionalStatement && hasStatement) {
      if ((!currentFilters.hideUpdated || !isProfessionalStatementUpdated) && (!currentFilters.hideUnchanged || isProfessionalStatementUpdated)) {
        return true;
      }
    }
  
    const hasKeywords = (provider.data_for_review.searchable_keywords?.length ?? 0) > 0;
    if (!currentFilters.hideSearchableKeywords && hasKeywords) {
      if ((!currentFilters.hideUpdated || !isKeywordsUpdated) && (!currentFilters.hideUnchanged || isKeywordsUpdated)) {
          return true;
      }
    }

    return false;
  };


  const processedProviders = useMemo(() => {
    let filtered = [...providers];

    if (filters.hideUpdatedProviders) {
      filtered = filtered.filter(p => !isProviderUpdated(p));
    }
    
    filtered = filtered.filter((p) => providerHasVisibleContent(p, filters));


    let sorted = filtered.sort((a, b) => {
      const nameA =
        `${a.last_name} ${a.first_name} ${a.middle_name || ''}`.trim();
      const nameB =
        `${b.last_name} ${b.first_name} ${b.middle_name || ''}`.trim();

      if (sortBy === 'name-asc') {
        return nameA.localeCompare(nameB);
      } else {
        return nameB.localeCompare(nameA);
      }
    });
    
    return sorted;
  }, [providers, filters, sortBy]);

  const paginatedProviders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return processedProviders.slice(startIndex, endIndex);
  }, [processedProviders, currentPage, itemsPerPage]);

  const processData = (jsonString: string): ProviderWithSelections[] => {
    const data: InputSchema = JSON.parse(jsonString);

    if (
      !data.data_enrichment_recommendations ||
      !Array.isArray(data.data_enrichment_recommendations)
    ) {
      throw new Error(
        'Invalid JSON format: "data_enrichment_recommendations" array not found.'
      );
    }

    return data.data_enrichment_recommendations.map((rec) => {
      const p = rec.internal_provider_profile;
      const suggestions = rec.provider_profile_suggestions;

      if (!p.npi) throw new Error('Provider is missing npi');

      const imageSuggestions = suggestions?.image_suggestions;
      const statementSuggestions =
        suggestions?.professional_statement_suggestions;
      const keywordSuggestions = suggestions?.clinical_keyword_suggestions;

      const provider: Provider = {
        provider_id: p.npi,
        first_name: p.first_name,
        middle_name: p.middle_name,
        last_name: p.last_name,
        data_for_review: {
          image_url: {
            current: imageSuggestions?.internal_image_url ?? null,
            proposed_updates:
              imageSuggestions?.suggested_images?.map((img) => ({
                value: img.image_url,
                confidence_score: img.confidence_score,
                source: img.data_source_url,
                rationale: '', // New schema does not have rationale for images
                selected: img.approved,
              })) ?? [],
          },
          professional_statement: {
            current:
              statementSuggestions?.internal_professional_statement ?? null,
            proposed_updates:
              statementSuggestions?.suggested_professional_statements?.map(
                (stmt) => ({
                  value: stmt.statement,
                  confidence_score: stmt.confidence_score,
                  source: stmt.data_source_urls,
                  rationale: '', // New schema does not have rationale for statements
                  selected: stmt.approved,
                })
              ) ?? [],
          },
          searchable_keywords:
            keywordSuggestions?.map((kw) => ({
              current: kw.internal_keyword,
              proposed_updates: kw.suggested_keywords.map((sug) => ({
                value: sug.keyword,
                confidence_score: sug.confidence_score,
                source: sug.data_source_urls,
                rationale: sug.rationale,
                selected: sug.approved,
              })),
            })) ?? [],
        },
      };

      const imageUrlSelection =
        provider.data_for_review.image_url?.proposed_updates?.findIndex(
          (u) => u.selected
        ) ?? -1;
      const professionalStatementSelection =
        provider.data_for_review.professional_statement?.proposed_updates?.findIndex(
          (u) => u.selected
        ) ?? -1;

      return {
        ...provider,
        selections: {
          imageUrl:
            imageUrlSelection !== -1
              ? String(imageUrlSelection)
              : 'no-change',
          professionalStatement:
            professionalStatementSelection !== -1
              ? String(professionalStatementSelection)
              : 'no-change',
        },
      };
    });
  };

  const handleDataLoad = (jsonString: string) => {
    if (!jsonString.trim()) {
      toast({
        variant: 'destructive',
        title: 'Input is empty',
        description: 'Please paste JSON or upload a file.',
      });
      return;
    }
    try {
      const processedData = processData(jsonString);
      setProviders(processedData);
      toast({
        title: 'Success!',
        description: `Loaded ${processedData.length} provider records for review.`,
        action: <ToastAction altText="Dismiss">Dismiss</ToastAction>,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Invalid JSON Data',
        description: `Please check the format of your data. Error: ${errorMessage}`,
      });
      console.error(error);
    }
  };

  const handleUseSampleData = () => {
    handleDataLoad(JSON.stringify(initialData));
  };

  const handleResetData = () => {
    setProviders([]);
    handleClearFilters();
  };

  const handleClearFilters = () => {
    setFilters({
      hideProfileImage: false,
      hideProfessionalStatement: false,
      hideSearchableKeywords: false,
      hideUnchanged: false,
      hideUpdated: false,
      hideUpdatedProviders: false,
    });
    setSortBy('name-asc');
    setCurrentPage(1);
  };


  const handleSelectionChange = (
    providerId: string,
    field: 'imageUrl' | 'professionalStatement',
    value: string
  ) => {
    setProviders((prev) =>
      prev.map((p) =>
        p.provider_id === providerId
          ? { ...p, selections: { ...p.selections, [field]: value } }
          : p
      )
    );
  };

  const handleKeywordToggle = (
    providerId: string,
    keywordGroupIndex: number,
    updateIndex: number
  ) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.provider_id === providerId) {
          const newProvider = { ...p };
          const newKeywords = [
            ...newProvider.data_for_review.searchable_keywords,
          ];
          const keywordGroup = { ...newKeywords[keywordGroupIndex] };
          const newProposedUpdates = [...keywordGroup.proposed_updates];
          const update = { ...newProposedUpdates[updateIndex] };
          update.selected = !update.selected;
          newProposedUpdates[updateIndex] = update;
          keywordGroup.proposed_updates = newProposedUpdates;
          newKeywords[keywordGroupIndex] = keywordGroup;
          newProvider.data_for_review = {
            ...newProvider.data_for_review,
            searchable_keywords: newKeywords,
          };
          return newProvider;
        }
        return p;
      })
    );
  };

  const handleKeywordSelectionAll = (
    providerId: string,
    keywordGroupIndex: number,
    select: boolean
  ) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.provider_id === providerId) {
          const newProvider = { ...p };
          const newKeywords = [
            ...newProvider.data_for_review.searchable_keywords,
          ];
          const keywordGroup = { ...newKeywords[keywordGroupIndex] };
          keywordGroup.proposed_updates = keywordGroup.proposed_updates.map(
            (u) => ({ ...u, selected: select })
          );
          newKeywords[keywordGroupIndex] = keywordGroup;
          newProvider.data_for_review = {
            ...newProvider.data_for_review,
            searchable_keywords: newKeywords,
          };
          return newProvider;
        }
        return p;
      })
    );
  };

  const handleDownload = () => {
    if (providers.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Data',
        description: 'Load data before exporting.',
      });
      return;
    }

    const recommendations = providers.map((pws) => {
      const { selections, ...providerData } = pws;

      const approvedImageIndex =
        selections.imageUrl !== 'no-change'
          ? parseInt(selections.imageUrl, 10)
          : -1;
      const approvedStatementIndex =
        selections.professionalStatement !== 'no-change'
          ? parseInt(selections.professionalStatement, 10)
          : -1;

      return {
        internal_provider_profile: {
          first_name: providerData.first_name,
          middle_name: providerData.middle_name,
          last_name: providerData.last_name,
          npi: providerData.provider_id,
        },
        provider_profile_suggestions: {
          professional_statement_suggestions: {
            internal_professional_statement:
              providerData.data_for_review.professional_statement.current,
            suggested_professional_statements:
              providerData.data_for_review.professional_statement.proposed_updates.map(
                (update, index) => ({
                  statement: update.value,
                  data_source: 'combined_data',
                  data_source_urls: Array.isArray(update.source)
                    ? update.source
                    : [update.source],
                  confidence_score: update.confidence_score as number,
                  approved: index === approvedStatementIndex,
                })
              ),
          },
          image_suggestions: {
            internal_image_url: providerData.data_for_review.image_url.current,
            suggested_images:
              providerData.data_for_review.image_url.proposed_updates.map(
                (update, index) => ({
                  image_url: update.value,
                  data_source_url: Array.isArray(update.source)
                    ? update.source[0]
                    : update.source,
                  confidence_score: update.confidence_score as number,
                  approved: index === approvedImageIndex,
                })
              ),
          },
          clinical_keyword_suggestions:
            providerData.data_for_review.searchable_keywords.map(
              (keywordGroup) => ({
                internal_keyword: keywordGroup.current,
                suggested_keywords: keywordGroup.proposed_updates.map(
                  (update) => ({
                    keyword: update.value,
                    data_source_urls: Array.isArray(update.source)
                      ? update.source
                      : [update.source],
                    confidence_score: update.confidence_score as number,
                    rationale: update.rationale,
                    approved: !!update.selected,
                  })
                ),
              })
            ),
        },
      };
    });

    const outputData: InputSchema = {
      data_enrichment_recommendations: recommendations,
    };

    const jsonString = JSON.stringify(outputData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'approved_data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Download Started',
      description: 'Your approved_data.json file is downloading.',
    });
  };
  
  const appliedFilters = useMemo(() => {
    const applied: {key: keyof Filters, label: string}[] = [];
    if (filters.hideProfileImage) applied.push({key: 'hideProfileImage', label: 'Hiding Profile Image'});
    if (filters.hideProfessionalStatement) applied.push({key: 'hideProfessionalStatement', label: 'Hiding Professional Statement'});
    if (filters.hideSearchableKeywords) applied.push({key: 'hideSearchableKeywords', label: 'Hiding Searchable Keywords'});
    if (filters.hideUnchanged) applied.push({key: 'hideUnchanged', label: 'Hiding Unchanged Fields'});
    if (filters.hideUpdated) applied.push({key: 'hideUpdated', label: 'Hiding Updated Fields'});
    if (filters.hideUpdatedProviders) applied.push({key: 'hideUpdatedProviders', label: 'Hiding Updated Providers'});
    return applied;
  }, [filters]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader
        onDownload={handleDownload}
        hasData={providers.length > 0}
        onToggleAllCards={handleToggleAllCards}
        allCardsExpanded={allCardsExpanded}
      />
      <main className="flex-grow p-4 md:p-8 pb-32">
        {providers.length === 0 ? (
          <DataUploader
            onDataLoad={handleDataLoad}
            onUseSampleData={handleUseSampleData}
          />
        ) : (
          <div>
            <div className="mb-6 flex items-center text-sm text-muted-foreground">
                <button onClick={handleResetData} className="hover:underline">Provider data input</button>
                <ChevronRight className="h-4 w-4 mx-1" />
                <span className="font-medium text-foreground">Provider review</span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
               <div>
                  <p className="text-sm text-muted-foreground">
                    {processedProviders.length} {processedProviders.length === 1 ? 'provider' : 'providers'}
                  </p>
              </div>
              <div className="flex items-center gap-2">

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="relative">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                    {appliedFilters.length > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto">
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideProfileImage"
                          checked={filters.hideProfileImage}
                          onCheckedChange={() => handleFilterChange('hideProfileImage')}
                        />
                        <Label htmlFor="hideProfileImage">Hide Profile Image</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideProfessionalStatement"
                          checked={filters.hideProfessionalStatement}
                          onCheckedChange={() =>
                            handleFilterChange('hideProfessionalStatement')
                          }
                        />
                        <Label htmlFor="hideProfessionalStatement">
                          Hide Professional Statement
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideSearchableKeywords"
                          checked={filters.hideSearchableKeywords}
                          onCheckedChange={() =>
                            handleFilterChange('hideSearchableKeywords')
                          }
                        />
                        <Label htmlFor="hideSearchableKeywords">
                          Hide Searchable Keywords
                        </Label>
                      </div>
                    </div>
                    <Separator />
                    <div className="grid gap-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideUnchanged"
                          checked={filters.hideUnchanged}
                          onCheckedChange={() => handleFilterChange('hideUnchanged')}
                        />
                        <Label htmlFor="hideUnchanged">Hide Unchanged Fields</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideUpdated"
                          checked={filters.hideUpdated}
                          onCheckedChange={() => handleFilterChange('hideUpdated')}
                        />
                        <Label htmlFor="hideUpdated">Hide Updated Fields</Label>                      </div>
                    </div>
                    <Separator />
                    <div className="grid gap-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="hideUpdatedProviders"
                          checked={filters.hideUpdatedProviders}
                          onCheckedChange={() => handleFilterChange('hideUpdatedProviders')}
                        />
                        <Label htmlFor="hideUpdatedProviders">Hide Updated Providers</Label>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Select value={sortBy} onValueChange={(value) => handleSortChange(value as SortByType)}>
                <SelectTrigger className="w-full md:w-[180px] h-9">
                  <ArrowDownAZ className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                  <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                </SelectContent>
              </Select>

              </div>
            </div>

            {appliedFilters.length > 0 && (
              <div className="flex items-center flex-wrap gap-2 mb-6">
                {appliedFilters.map((filter) => (
                  <Badge key={filter.key} variant="secondary" className="pr-1">
                    {filter.label}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="ml-1 h-5 w-5"
                      onClick={() => handleFilterChange(filter.key)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                 <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-muted-foreground"
                    onClick={handleClearFilters}
                  >
                    Reset
                  </Button>
              </div>
            )}


            <div className="space-y-6">
              {paginatedProviders.length > 0 ? (
                  paginatedProviders.map((provider) => (
                  <ProviderCard
                    key={provider.provider_id}
                    provider={provider}
                    onSelectionChange={handleSelectionChange}
                    onKeywordToggle={handleKeywordToggle}
                    onKeywordSelectAll={handleKeywordSelectionAll}
                    filters={filters}
                    isUpdated={isProviderUpdated(provider)}
                    isExpanded={allCardsExpanded}
                  />
                ))
              ) : (
                <Card className="shadow-none border-dashed border-2">
                  <CardContent className="p-10 text-center">
                    <Info className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No matching providers</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Try adjusting your filter criteria to see more results.
                    </p>
                  </CardContent>
                </Card>
              )}
               <div className="h-24" />
            </div>
             <PaginationControls
                totalItems={processedProviders.length}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(value) => {
                  setItemsPerPage(value);
                  setCurrentPage(1);
                }}
              />
          </div>
        )}
      </main>
      <Toaster />
    </div>
  );
}
