import { Promotion } from "@workspace/schemas/promotion";
import { Column as Flex } from "@workspace/ui/components/flex";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { HelpCircle } from "lucide-react";

interface PromotionComponentProps {
  promotions: Promotion[];
}

/**
 * Promotion component to display promotion offers
 * @param promotions - Array of promotion objects
 */
export function PromotionComponent({ promotions }: PromotionComponentProps) {
  if (!promotions || !promotions.length) {
    return null;
  }

  const getTooltipContent = (promotion: Promotion) => {
    const discountType = promotion.discount_type?.toLowerCase() || "";
    const discountValue = promotion.discount_value;

    let description = "";
    if (discountType.includes("percentage")) {
      description = `The hourly rate for this booking will be reduced by ${discountValue}%`;
    } else if (discountType.includes("new")) {
      description =
        "The hourly rate for this booking will be at a new, better price than the original.";
    } else {
      description = `Special offer: ${promotion.discount_type} - ${discountValue}`;
    }

    return (
      <div className="space-y-2">
        <p className="font-medium">Special offer for you:</p>
        <p className="text-sm">{description}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            Only valid on: {new Date(promotion.start_date).toLocaleDateString()} -{" "}
            {new Date(promotion.end_date).toLocaleDateString()}
          </span>
        </div>
      </div>
    );
  };

  return (
    <TooltipProvider>
      <div className="space-y-2">
        {promotions.map((promotion) => (
          <Flex
            key={promotion.documentId}
            className="border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg h-[48px]"
          >
            <Flex className="p-3">
              <div className="flex items-center justify-between gap-2">
                {/* Promotion Name */}
                <h4 className="font-semibold text-gray-900 text-sm">{promotion.promotion_name}</h4>

                {/* Help Icon with Tooltip */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="left"
                    className="max-w-xs bg-white border border-gray-200 shadow-lg"
                  >
                    {getTooltipContent(promotion)}
                  </TooltipContent>
                </Tooltip>
              </div>
            </Flex>
          </Flex>
        ))}
      </div>
    </TooltipProvider>
  );
}

export default PromotionComponent;
