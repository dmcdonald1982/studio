'use client';

import { useState } from 'react';
import type { Provider, ProviderWithSelections } from '@/types';
import AppHeader from '@/components/app-header';
import DataUploader from '@/components/data-uploader';
import ProviderCard from '@/components/provider-card';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { initialData } from '@/lib/initial-data';

export default function Home() {
  const [providers, setProviders] = useState<ProviderWithSelections[]>([]);
  const { toast } = useToast();

  const processData = (jsonString: string): ProviderWithSelections[] => {
    const data: Provider[] = JSON.parse(jsonString);
    // Basic validation
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('JSON must be a non-empty array.');
    }

    return data.map((p) => {
      if (!p.provider_id) throw new Error('Provider is missing provider_id');

      const imageUrlSelection =
        p.data_for_review.image_url?.proposed_updates?.findIndex(
          (u) => u.selected
        ) ?? -1;
      const professionalStatementSelection =
        p.data_for_review.professional_statement?.proposed_updates?.findIndex(
          (u) => u.selected
        ) ?? -1;

      return {
        ...p,
        data_for_review: {
          ...p.data_for_review,
          searchable_keywords:
            p.data_for_review.searchable_keywords?.map((kw) => ({
              ...kw,
              proposed_updates:
                kw.proposed_updates?.map((u) => ({
                  ...u,
                  selected: u.selected || false,
                })) || [],
            })) || [],
          image_url: {
            ...p.data_for_review.image_url,
            proposed_updates:
              p.data_for_review.image_url?.proposed_updates?.map((u) => ({
                ...u,
              })) || [],
          },
          professional_statement: {
            ...p.data_for_review.professional_statement,
            proposed_updates:
              p.data_for_review.professional_statement?.proposed_updates?.map(
                (u) => ({ ...u })
              ) || [],
          },
        },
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

  const handleReset = () => {
    setProviders([]);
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

    const outputData: Provider[] = providers.map((pws) => {
      const { selections, ...providerData } = pws;

      const finalProvider: Provider = {
        ...providerData,
        data_for_review: {
          ...providerData.data_for_review,
          image_url: {
            ...providerData.data_for_review.image_url,
            proposed_updates:
              providerData.data_for_review.image_url.proposed_updates.map(
                (update, index) => ({
                  ...update,
                  selected: selections.imageUrl === String(index),
                })
              ),
          },
          professional_statement: {
            ...providerData.data_for_review.professional_statement,
            proposed_updates:
              providerData.data_for_review.professional_statement.proposed_updates.map(
                (update, index) => ({
                  ...update,
                  selected: selections.professionalStatement === String(index),
                })
              ),
          },
          // searchable_keywords 'selected' status is already up-to-date in the state
          searchable_keywords:
            providerData.data_for_review.searchable_keywords,
        },
      };

      return finalProvider;
    });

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

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        onDownload={handleDownload}
        onReset={handleReset}
        hasData={providers.length > 0}
      />
      <main className="flex-grow p-4 md:p-8">
        {providers.length === 0 ? (
          <DataUploader
            onDataLoad={handleDataLoad}
            onUseSampleData={handleUseSampleData}
          />
        ) : (
          <div className="space-y-6">
            {providers.map((provider) => (
              <ProviderCard
                key={provider.provider_id}
                provider={provider}
                onSelectionChange={handleSelectionChange}
                onKeywordToggle={handleKeywordToggle}
                onKeywordSelectAll={handleKeywordSelectionAll}
              />
            ))}
          </div>
        )}
      </main>
      <Toaster />
    </div>
  );
}
