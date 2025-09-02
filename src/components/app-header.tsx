
import { Button } from '@/components/ui/button';
import {
  Download,
  BrainCircuit,
  RotateCcw,
  ChevronsUpDown,
  ChevronsDownUp,
} from 'lucide-react';
import type { FC } from 'react';

interface AppHeaderProps {
  onDownload: () => void;
  onReset: () => void;
  hasData: boolean;
  allCardsExpanded: boolean;
  onToggleAllCards: () => void;
}

const AppHeader: FC<AppHeaderProps> = ({
  onDownload,
  onReset,
  hasData,
  allCardsExpanded,
  onToggleAllCards,
}) => {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
      <div className="flex items-center gap-3">
        <BrainCircuit className="w-8 h-8 text-primary" />
        <h1 className="text-lg md:text-2xl font-bold text-foreground">
          Intelligent Provider Data Enrichment
        </h1>
      </div>
      {hasData && (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onToggleAllCards} className='hidden md:inline-flex'>
            {allCardsExpanded ? (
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
          <Button variant="outline" onClick={onReset} size="sm">
            <RotateCcw className="mr-0 md:mr-2 h-4 w-4" /> 
            <span className="hidden md:inline">Reset</span>
          </Button>
          <Button onClick={onDownload} size="sm">
            <Download className="mr-0 md:mr-2 h-4 w-4" /> 
            <span className="hidden md:inline">Save Progress</span>
          </Button>
        </div>
      )}
    </header>
  );
};

export default AppHeader;
