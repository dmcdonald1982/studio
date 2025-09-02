
'use client';

import { useState, useRef, type ChangeEvent, type FC } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, TestTube2 } from 'lucide-react';
import { Label } from './ui/label';

interface DataUploaderProps {
  onDataLoad: (jsonString: string) => void;
  onUseSampleData: () => void;
}

const DataUploader: FC<DataUploaderProps> = ({ onDataLoad, onUseSampleData }) => {
  const [jsonText, setJsonText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setJsonText(text);
        onDataLoad(text);
      };
      reader.readAsText(file);
    }
  };

  const handleLoadData = () => {
    onDataLoad(jsonText);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg border-2 rounded-xl">
        <CardHeader>
          <CardTitle className="text-2xl">Load Provider Data</CardTitle>
          <CardDescription>
            Upload a JSON file or paste the text to begin the review process.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="paste">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="paste">
                <FileText className="mr-2 h-4 w-4" />
                Paste Text
              </TabsTrigger>
              <TabsTrigger value="upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload File
              </TabsTrigger>
            </TabsList>
            <TabsContent value="paste" className="mt-4">
              <Textarea
                placeholder="Paste your JSON data here..."
                className="min-h-[200px] font-mono text-sm rounded-lg"
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
              />
              <Button onClick={handleLoadData} className="w-full mt-4">
                Load Data
              </Button>
            </TabsContent>
            <TabsContent value="upload" className="mt-4">
              <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg">
                <Upload className="w-12 h-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">
                  Click the button to upload a JSON file.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Select File
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
            <div className="relative w-full flex items-center">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink mx-4 text-xs text-muted-foreground">OR</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
             <Button
                variant="secondary"
                className="w-full"
                onClick={onUseSampleData}
              >
                <TestTube2 className="mr-2 h-4 w-4" />
                Use Test/Example Data
              </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default DataUploader;
