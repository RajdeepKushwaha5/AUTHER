import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, User, Bell, Shield, Palette, Mail, Globe, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { SelectField, SelectOption } from '@/components/ui/select-field';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { RadioField, RadioGroup } from '@/components/ui/radio-field';
import { ScrollReveal, FadeIn, StaggerContainer, StaggerItem } from '@/components/ui/animations';

export default function FormShowcase() {
  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    bio: '',
    website: '',
    password: '',
    confirmPassword: '',
    language: '',
    timezone: '',
    visibility: 'public',
    emailNotifications: false,
    pushNotifications: true,
    marketing: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const languageOptions: SelectOption[] = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
    { value: 'ja', label: 'Japanese' },
  ];

  const timezoneOptions: SelectOption[] = [
    { value: 'utc', label: 'UTC (Coordinated Universal Time)' },
    { value: 'est', label: 'EST (Eastern Standard Time)' },
    { value: 'pst', label: 'PST (Pacific Standard Time)' },
    { value: 'cst', label: 'CST (Central Standard Time)' },
    { value: 'jst', label: 'JST (Japan Standard Time)' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation
    const newErrors: Record<string, string> = {};
    
    if (!formData.displayName) {
      newErrors.displayName = 'Display name is required';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      // Handle successful submission
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-subtle">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <FadeIn>
          <div className="space-y-2">
            <h1 className="heading-1">Form Components</h1>
            <p className="text-muted-foreground text-lg">
              Comprehensive showcase of all form components with animations
            </p>
          </div>
        </FadeIn>

        <form onSubmit={handleSubmit} className="space-y-6">
          <StaggerContainer staggerDelay={0.1}>
            {/* Profile Settings */}
            <StaggerItem>
              <ScrollReveal>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-accent" />
                      <CardTitle>Profile Information</CardTitle>
                    </div>
                    <CardDescription>Update your public profile details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <InputField
                        label="Display Name"
                        placeholder="Enter your display name"
                        value={formData.displayName}
                        onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                        error={errors.displayName}
                        required
                      />
                      
                      <InputField
                        label="Username"
                        placeholder="@username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        helperText="This is your unique identifier"
                      />
                    </div>

                    <InputField
                      label="Email"
                      type="email"
                      icon={Mail}
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      error={errors.email}
                      required
                    />

                    <InputField
                      label="Bio"
                      placeholder="Tell us about yourself..."
                      isTextarea
                      rows={4}
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      helperText={`${formData.bio.length}/500 characters`}
                    />

                    <InputField
                      label="Website"
                      type="url"
                      icon={Globe}
                      iconPosition="left"
                      placeholder="https://yourwebsite.com"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                  </CardContent>
                </Card>
              </ScrollReveal>
            </StaggerItem>

            {/* Security Settings */}
            <StaggerItem>
              <ScrollReveal>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-accent" />
                      <CardTitle>Security</CardTitle>
                    </div>
                    <CardDescription>Update your password and security settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <InputField
                        variant="floating"
                        label="New Password"
                        type="password"
                        showPasswordToggle
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        helperText="At least 8 characters"
                      />
                      
                      <InputField
                        variant="floating"
                        label="Confirm Password"
                        type="password"
                        showPasswordToggle
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        error={errors.confirmPassword}
                      />
                    </div>

                    <RadioGroup
                      label="Profile Visibility"
                      description="Control who can see your profile"
                      orientation="vertical"
                    >
                      <RadioField
                        label="Public"
                        description="Anyone can view your profile"
                        value="public"
                        checked={formData.visibility === 'public'}
                        onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                        name="visibility"
                      />
                      <RadioField
                        label="Private"
                        description="Only approved followers can view"
                        value="private"
                        checked={formData.visibility === 'private'}
                        onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                        name="visibility"
                      />
                      <RadioField
                        label="Friends Only"
                        description="Only people you follow can view"
                        value="friends"
                        checked={formData.visibility === 'friends'}
                        onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                        name="visibility"
                      />
                    </RadioGroup>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </StaggerItem>

            {/* Preferences */}
            <StaggerItem>
              <ScrollReveal>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Palette className="w-5 h-5 text-accent" />
                      <CardTitle>Preferences</CardTitle>
                    </div>
                    <CardDescription>Customize your AUTHΞR experience</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <SelectField
                        label="Language"
                        options={languageOptions}
                        placeholder="Select your language"
                        value={formData.language}
                        onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                        helperText="Your preferred language for the interface"
                      />
                      
                      <SelectField
                        label="Timezone"
                        options={timezoneOptions}
                        placeholder="Select your timezone"
                        value={formData.timezone}
                        onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                        helperText="Used for displaying timestamps"
                      />
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </StaggerItem>

            {/* Notifications */}
            <StaggerItem>
              <ScrollReveal>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-accent" />
                      <CardTitle>Notifications</CardTitle>
                    </div>
                    <CardDescription>Configure how you receive notifications</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <CheckboxField
                      label="Email Notifications"
                      description="Receive email updates about your activity"
                      checked={formData.emailNotifications}
                      onChange={(e) => setFormData({ ...formData, emailNotifications: e.target.checked })}
                    />
                    
                    <CheckboxField
                      label="Push Notifications"
                      description="Receive push notifications in your browser"
                      checked={formData.pushNotifications}
                      onChange={(e) => setFormData({ ...formData, pushNotifications: e.target.checked })}
                    />
                    
                    <CheckboxField
                      label="Marketing Emails"
                      description="Receive emails about new features and updates"
                      checked={formData.marketing}
                      onChange={(e) => setFormData({ ...formData, marketing: e.target.checked })}
                    />
                  </CardContent>
                </Card>
              </ScrollReveal>
            </StaggerItem>

            {/* Component Showcase */}
            <StaggerItem>
              <ScrollReveal>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Eye className="w-5 h-5 text-accent" />
                      <CardTitle>Component Showcase</CardTitle>
                    </div>
                    <CardDescription>Examples of all form component variants and states</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <InputField
                        variant="search"
                        placeholder="Search settings..."
                      />
                      
                      <InputField
                        variant="floating"
                        label="Floating Label Input"
                        placeholder="Type something..."
                      />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <InputField
                        label="Small Input"
                        inputSize="sm"
                        placeholder="Small"
                      />
                      <InputField
                        label="Medium Input"
                        inputSize="md"
                        placeholder="Medium"
                      />
                      <InputField
                        label="Large Input"
                        inputSize="lg"
                        placeholder="Large"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <InputField
                        label="Error State"
                        error="This field has an error"
                        placeholder="Error example"
                      />
                      <InputField
                        label="Success State"
                        success="Looks good!"
                        placeholder="Success example"
                        defaultValue="Valid input"
                      />
                    </div>

                    <RadioGroup label="Size Options" orientation="horizontal">
                      <RadioField label="Small" value="sm" name="size" size="sm" />
                      <RadioField label="Medium" value="md" name="size" size="md" />
                      <RadioField label="Large" value="lg" name="size" size="lg" />
                    </RadioGroup>

                    <div className="flex gap-6">
                      <CheckboxField label="Small Checkbox" size="sm" />
                      <CheckboxField label="Medium Checkbox" size="md" />
                      <CheckboxField label="Large Checkbox" size="lg" />
                    </div>

                    <InputField
                      label="Disabled Input"
                      placeholder="This input is disabled"
                      disabled
                    />
                  </CardContent>
                </Card>
              </ScrollReveal>
            </StaggerItem>

            {/* Save Button */}
            <StaggerItem>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button type="submit" className="w-full" size="lg">
                  <Save className="w-5 h-5 mr-2" />
                  Save All Changes
                </Button>
              </motion.div>
            </StaggerItem>
          </StaggerContainer>
        </form>
      </div>
    </div>
  );
}
