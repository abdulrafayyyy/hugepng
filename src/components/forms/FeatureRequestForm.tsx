import { Button } from "@/components/ui/button";
import { Lightbulb } from "lucide-react";

// No third-party form submissions or credentials in the open-source build.
export function FeatureRequestForm() {
  return (
    <Button asChild variant="outline" className="gap-2">
      <a href="https://github.com/abdulrafayyyy/hugepng/issues/new" target="_blank" rel="noopener noreferrer">
        <Lightbulb className="h-4 w-4" /> Report a feature idea on GitHub
      </a>
    </Button>
  );
}
