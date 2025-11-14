interface PageHeaderProps {
  title: string;
  description?: string;
}

export const PageHeader = ({ title, description }: PageHeaderProps) => {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="min-h-24 sm:h-32 bg-gradient-primary rounded-lg flex items-center px-4 sm:px-8 py-6 sm:py-0 mb-4 sm:mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-foreground mb-2">
            {title}
          </h1>
          {description && (
            <p className="text-sm sm:text-base text-primary-foreground/80">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
