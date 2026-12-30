import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageFile } from "@/types";

interface RenameDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRename: (id: string, newName: string) => void;
  image: ImageFile | null;
}

export function RenameDialog({
  isOpen,
  onClose,
  onRename,
  image,
}: RenameDialogProps) {
  const [newName, setNewName] = useState("");

  const handleSubmit = () => {
    if (!newName.trim() || !image) return;

    // Remove extension from new name if provided, we'll add the correct one
    const nameWithoutExt = newName.trim().replace(/\.[^/.]+$/, "");
    onRename(image.id, nameWithoutExt);

    setNewName("");
    onClose();
  };

  const handleClose = () => {
    setNewName("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-card border-primary/20 shadow-xl shadow-primary/10">
        <DialogHeader>
          <DialogTitle className="text-foreground text-xl font-bold">
            Rename Image
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground font-medium">
              New filename
            </Label>
            <Input
              id="name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter new filename"
              className="bg-background border-border focus:ring-primary/30 focus:border-primary/50"
              onKeyDown={(e) => {
                if (e.key === "Enter" && newName.trim()) {
                  handleSubmit();
                }
              }}
            />
          </div>

          <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3 border border-border">
            Will rename {image?.name || "the image"} with the new filename
          </p>

          <div className="flex justify-end space-x-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="border-border hover:border-primary/40 hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!newName.trim()}
              className="bg-secondary hover:bg-secondary/90 text-black font-semibold shadow-lg"
            >
              Rename
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
