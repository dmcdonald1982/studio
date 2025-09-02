
import { Button } from '@/components/ui/button';
import {
  Download,
  BrainCircuit,
  RotateCcw,
  Filter,
  Check,
  ChevronsUpDown,
  ChevronsDownUp,
  ArrowDownAZ,
} from 'lucide-react';
import type { FC } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import type { Filters } from '@/types';
import { Separator } from './ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import type { SortByType } from '@/app/page';

interface AppHeaderProps {
  onDownload: () => void;
  onReset: () => void;
  hasData: boolean;
  filters: Filters;
  onFilterChange: (filter: keyof Filters) => void;
  onToggleAllCards: () => void;
  areAllCardsExpanded: boolean;
  sortBy: SortByType;
  onSortChange: (value: SortByType) => void;
}

const AppHeader: FC<AppHeaderProps> = ({
  onDownload,
  onReset,
  hasData,
  filters,
  onFilterChange,
  onToggleAllCards,
  areAllCardsExpanded,
  sortBy,
  onSortChange,
}) => {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
      <div className="flex items-center gap-3">
        <BrainCircuit className="w-8 h-8 text-primary" />
        <h1 className="text-xl md:text-2xl font-bold text-foreground">
          Intelligent Provider Data Enrichment
        </h1>
      </div>
      {hasData && (
        <div className="flex items-center gap-2">
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-[180px] h-9">
              <ArrowDownAZ className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={onToggleAllCards}>
            {areAllCardsExpanded ? (
              <>
                <ChevronsUpDown className="mr-2 h-4 w-4" />
                Collapse All
              </>
            ) : (
              <>
                <ChevronsDownUp className="mr-2 h-4 w-4" />
                Expand All
              </>
            )}
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Global Filters</h4>
                  <p className="text-sm text-muted-foreground">
                    Show or hide sections and updated items.
                  </p>
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="profileImage"
                      checked={filters.profileImage}
                      onCheckedChange={() => onFilterChange('profileImage')}
                    />
                    <Label htmlFor="profileImage">Profile Image</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="professionalStatement"
                      checked={filters.professionalStatement}
                      onCheckedChange={() =>
                        onFilterChange('professionalStatement')
                      }
                    />
                    <Label htmlFor="professionalStatement">
                      Professional Statement
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="searchableKeywords"
                      checked={filters.searchableKeywords}
                      onCheckedChange={() =>
                        onFilterChange('searchableKeywords')
                      }
                    />
                    <Label htmlFor="searchableKeywords">
                      Searchable Keywords
                    </Label>
                  </div>
                </div>
                <Separator />
                <div className="grid gap-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="showUpdated"
                      checked={filters.showUpdated}
                      onCheckedChange={() => onFilterChange('showUpdated')}
                    />
                    <Label htmlFor="showUpdated">Show Updated Cards</Label>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={onReset} size="sm">
            <RotateCcw className="mr-2 h-4 w-4" /> Reset
          </Button>
          <Button onClick={onDownload} size="sm">
            <Download className="mr-2 h-4 w-4" /> Save Progress
          </Button>
        </div>
      )}
    </header>
  );
};

export default AppHeader;
