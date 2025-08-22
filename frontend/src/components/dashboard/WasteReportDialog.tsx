import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, MapPin, FileText, Loader2, Navigation } from "lucide-react";
import { wasteReportAPI, locationUtils, handleApiError, type WasteReport } from "@/lib/api";

interface WasteReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (report: WasteReport) => void;
}

export const WasteReportDialog = ({ open, onOpenChange, onSubmit }: WasteReportDialogProps) => {
  const [formData, setFormData] = useState({
    description: "",
    location: "",
    lat: 0,
    lng: 0,
    wasteType: "",
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string>("");

  const wasteTypes = [
    { value: "plastic", label: "Plastic Waste" },
    { value: "organic", label: "Organic Waste" },
    { value: "paper", label: "Paper & Cardboard" },
    { value: "glass", label: "Glass" },
    { value: "metal", label: "Metal" },
    { value: "electronic", label: "Electronic Waste" },
    { value: "construction", label: "Construction Debris" },
    { value: "hazardous", label: "Hazardous Materials" },
    { value: "mixed", label: "Mixed Waste" },
    { value: "other", label: "Other" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.description.trim()) {
      alert("Please provide a description");
      return;
    }
    
    if (!formData.wasteType) {
      alert("Please select a waste type");
      return;
    }

    if (!formData.lat || !formData.lng) {
      alert("Please get your current location or enter coordinates");
      return;
    }

    setIsSubmitting(true);

    try {
      const reportData = {
        description: formData.description.trim(),
        lat: formData.lat,
        lng: formData.lng,
        wasteType: formData.wasteType,
        image: selectedImage || undefined,
      };

      const response = await wasteReportAPI.create(reportData);

      if (response.success && response.data) {
        // Call the parent's onSubmit with the created report
        onSubmit(response.data);
        
        // Reset form
        setFormData({
          description: "",
          location: "",
          lat: 0,
          lng: 0,
          wasteType: "",
        });
        setSelectedImage(null);
        setImagePreview(null);
        setLocationError("");
        
        // Close dialog
        onOpenChange(false);
        
        alert("Waste report submitted successfully!");
      } else {
        const errorMessage = handleApiError(response);
        alert(`Failed to submit report: ${errorMessage}`);
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert("Please select a valid image file");
        return;
      }
      
      setSelectedImage(file);
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const getCurrentLocation = async () => {
    setIsGettingLocation(true);
    setLocationError("");

    try {
      const position = await locationUtils.getCurrentLocation();
      setFormData({
        ...formData,
        lat: position.lat,
        lng: position.lng,
        location: await locationUtils.coordinatesToAddress(position.lat, position.lng),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to get location";
      setLocationError(errorMessage);
      console.error("Location error:", error);
    } finally {
      setIsGettingLocation(false);
    }
  };

  const resetForm = () => {
    setFormData({
      description: "",
      location: "",
      lat: 0,
      lng: 0,
      wasteType: "",
    });
    setSelectedImage(null);
    setImagePreview(null);
    setLocationError("");
  };

  const handleDialogClose = (isOpen: boolean) => {
    if (!isOpen && !isSubmitting) {
      resetForm();
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Report Waste</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">Photo Evidence (Optional)</Label>
            <Card className="p-4 border-dashed border-2 border-muted-foreground/25">
              {imagePreview ? (
                <div className="space-y-2">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-48 object-cover rounded-md"
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">{selectedImage?.name}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedImage(null);
                        setImagePreview(null);
                      }}
                      className="text-xs text-destructive hover:text-destructive/80"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-2 text-center">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div className="text-sm text-muted-foreground">
                    <label htmlFor="image" className="cursor-pointer hover:text-primary">
                      Click to upload an image
                    </label>
                    <p className="text-xs">PNG, JPG up to 5MB</p>
                  </div>
                </div>
              )}
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </Card>
          </div>

          {/* Waste Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="wasteType">Waste Type *</Label>
            <Select value={formData.wasteType} onValueChange={(value) => setFormData({ ...formData, wasteType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select the type of waste" />
              </SelectTrigger>
              <SelectContent>
                {wasteTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location *
            </Label>
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                className="flex items-center gap-2"
              >
                {isGettingLocation ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4" />
                )}
                {isGettingLocation ? "Getting..." : "Get Current Location"}
              </Button>
            </div>

            {formData.location && (
              <div className="p-2 bg-muted rounded text-sm">
                <strong>Detected Location:</strong> {formData.location}
              </div>
            )}

            {locationError && (
              <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
                {locationError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="lat" className="text-xs">Latitude</Label>
                <Input
                  id="lat"
                  type="number"
                  step="any"
                  placeholder="0.000000"
                  value={formData.lat || ""}
                  onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="lng" className="text-xs">Longitude</Label>
                <Input
                  id="lng"
                  type="number"
                  step="any"
                  placeholder="0.000000"
                  value={formData.lng || ""}
                  onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Description *
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the waste issue you're reporting..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
            <p className="text-xs text-muted-foreground">
              Include details about the type and amount of waste, exact location details, etc.
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleDialogClose(false)} 
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1" 
              disabled={isSubmitting || !formData.description.trim() || !formData.wasteType || !formData.lat || !formData.lng}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                "Submit Report"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};