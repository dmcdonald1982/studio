export interface ProposedUpdate {
  value: string;
  confidence_score: string;
  rationale: string;
  source: string;
  selected?: boolean;
}

export interface ReviewableField {
  current: string;
  proposed_updates: ProposedUpdate[];
}

export interface SearchableKeywordItem {
  current: string;
  proposed_updates: ProposedUpdate[];
}

export interface DataForReview {
  image_url: ReviewableField;
  professional_statement: ReviewableField;
  searchable_keywords: SearchableKeywordItem[];
}

export interface Provider {
  first_name: string;
  last_name: string;
  provider_id: string;
  data_for_review: DataForReview;
}

export interface ProviderWithSelections extends Provider {
  selections: {
    imageUrl: string;
    professionalStatement: string;
  };
}
