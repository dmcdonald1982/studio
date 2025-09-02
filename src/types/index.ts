
export interface ProposedUpdate {
  value: string;
  confidence_score: string | number;
  rationale: string;
  source: string | string[];
  selected?: boolean;
}

export interface ReviewableField {
  current: string | null;
  proposed_updates: ProposedUpdate[];
}

export interface SearchableKeywordItem {
  current: string | null;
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
  middle_name: string | null;
  provider_id: string; // NPI
  data_for_review: DataForReview;
}

export interface ProviderWithSelections extends Provider {
  selections: {
    imageUrl: string;
    professionalStatement: string;
  };
}

// New Schema Types

export interface InternalProviderProfile {
  first_name: string;
  middle_name: string | null;
  last_name: string;
  npi: string;
}

export interface SuggestedProfessionalStatement {
  statement: string;
  data_source: string;
  data_source_urls: string[];
  confidence_score: number;
  approved: boolean;
}

export interface ProfessionalStatementSuggestions {
  internal_professional_statement: string | null;
  suggested_professional_statements: SuggestedProfessionalStatement[];
}

export interface SuggestedImage {
  image_url: string;
  data_source_url: string;
  confidence_score: number;
  approved: boolean;
}

export interface ImageSuggestions {
  internal_image_url: string | null;
  suggested_images: SuggestedImage[];
}

export interface SuggestedKeyword {
  keyword: string;
  data_source_urls: string[];
  confidence_score: number;
  rationale: string;
  approved: boolean;
}

export interface ClinicalKeywordSuggestionItem {
  internal_keyword: string | null;
  suggested_keywords: SuggestedKeyword[];
}

export interface ProviderProfileSuggestions {
  professional_statement_suggestions: ProfessionalStatementSuggestions;
  image_suggestions: ImageSuggestions;
  clinical_keyword_suggestions: ClinicalKeywordSuggestionItem[];
}

export interface DataEnrichmentRecommendation {
  internal_provider_profile: InternalProviderProfile;
  provider_profile_suggestions: ProviderProfileSuggestions;
}

export interface InputSchema {
  data_enrichment_recommendations: DataEnrichmentRecommendation[];
}

export interface Filters {
  hideProfileImage: boolean;
  hideProfessionalStatement: boolean;
  hideSearchableKeywords: boolean;
  hideUnchanged: boolean;
  hideUpdated: boolean;
  hideUpdatedProviders: boolean;
}
