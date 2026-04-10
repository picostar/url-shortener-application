import { createFileRoute } from '@tanstack/react-router';
import { UrlShortener } from '../components/UrlShortener';
import { AllMappings } from '../components/AllMappings';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return (
    <div className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mb-4">
            URL Shortener
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Transform long URLs into short, shareable links instantly
          </p>
        </div>
        
        <Tabs defaultValue="shorten" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="shorten">Shorten URL</TabsTrigger>
            <TabsTrigger value="mappings">All Mappings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="shorten" className="space-y-8">
            <UrlShortener />
          </TabsContent>
          
          <TabsContent value="mappings">
            <AllMappings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
