import { NavLink } from "react-router-dom";
import { Bus, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";

function Sidebar({ navItems, collapsed, onToggleCollapse, mobileOpen, onMobileOpenChange }) {
  const navClassName = ({ isActive }) =>
    cn(
      "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-emerald-600 text-white shadow-sm"
        : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300",
      collapsed && "justify-center px-2"
    );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r bg-card/95 backdrop-blur lg:flex lg:flex-col",
          collapsed ? "w-20" : "w-72"
        )}
      >
        <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-2")}>
          <div className="flex items-center gap-2">
            <Bus className="h-5 w-5 text-emerald-600" />
            {!collapsed && <span className="text-lg font-semibold">BusAdmin</span>}
          </div>
          <Button variant="ghost" size="icon" className="ml-auto" onClick={onToggleCollapse}>
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={navClassName}>
              <item.icon className={cn("h-4 w-4", !collapsed && "mr-2")} />
              {!collapsed && item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetHeader className="border-b p-4">
            <SheetTitle className="flex items-center gap-2">
              <Bus className="h-5 w-5 text-emerald-600" />
              BusAdmin
            </SheetTitle>
            <SheetDescription>Management navigation</SheetDescription>
          </SheetHeader>
          <nav className="space-y-1 p-3">
            {navItems.map((item) => (
              <NavLink
                key={`mobile-${item.path}`}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                  )
                }
                onClick={() => onMobileOpenChange(false)}
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default Sidebar;
