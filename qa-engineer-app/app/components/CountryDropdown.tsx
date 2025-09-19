import React, { useCallback, useEffect, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";
import InfiniteScroll from "react-infinite-scroll-component";
import debounce from "lodash/debounce";
import { fetchApi } from "@/lib/fetchApi";

// Define a type for country data
export interface Country {
  id: string;
  name: string;
  flag: string;
  phonecode: string;
}

const defaultLoadOptions = async ({
  search,
  take,
  skip,
}: {
  search: string;
  take: number;
  skip: number;
}): Promise<Country[]> => {
  const params = new URLSearchParams();
  params.append("take", take.toString());
  params.append("skip", skip.toString());
  if (search) {
    params.append("search_column", "name");
    params.append("search", search);
  }

  const data = await fetchApi(
    `/common-data/country?${params.toString()}`,
    { method: "GET" }
  );
  if (!data || !data.list) {
    return [];
  }
  return data.list;
};

export interface CountryDropdownProps {
  value?: Country;
  onChange?: (value: Country) => void;
  loadOptions?: (params: {
    search: string;
    take: number;
    skip: number;
  }) => Promise<Country[]>;
  placeholder?: string;
  className?: string; // Add className prop
  focusPurple?: boolean; // Add this prop for conditional focus styling
}

const PAGE_SIZE = 20;

const CountryDropdown: React.FC<CountryDropdownProps> = ({
  value,
  onChange,
  loadOptions = defaultLoadOptions,
  placeholder = "Select a country",
  className = "",
  focusPurple = false,
}) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  // Reset on search
  useEffect(() => {
    setCountries([]);
    setPage(0);
    setHasMore(true);
  }, [search]);

  // Load countries
  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      const newCountries = await loadOptions({
        search,
        take: PAGE_SIZE,
        skip: page * PAGE_SIZE,
      });
      if (!ignore) {
        setCountries((prev) => {
          const combined =
            page === 0 ? newCountries : [...prev, ...newCountries];
          // Remove duplicates by id
          const unique = Array.from(
            new Map(combined.map((c) => [c.id, c])).values()
          );
          return unique;
        });
        setHasMore(newCountries.length === PAGE_SIZE);
        setLoading(false);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [page, search, loadOptions]);

  // Ensure selected value is present in the list
  useEffect(() => {
    if (value && !countries.some((c) => c.id === value.id)) {
      setCountries((prev) => [value, ...prev]);
    }
  }, [value, countries]);

  // Debounce search input using lodash debounce
  const debouncedSetSearch = useCallback(
    debounce((val: string) => {
      setPage(0);
      setSearch(val);
    }, 1000),
    []
  );

  useEffect(() => {
    debouncedSetSearch(searchInput);
    return () => {
      debouncedSetSearch.cancel();
    };
  }, [searchInput, debouncedSetSearch]);

  return (
    <Select
      value={value?.id}
      onValueChange={(id) => {
        const selected = countries.find((c) => c.id === id);
        if (selected) onChange?.(selected);
      }}
    >
      <SelectTrigger className={`w-full text-white border-gray-600 ${value ? 'bg-gray-900' : 'bg-gray-900'} ${className} ${focusPurple}`}>
        <SelectValue placeholder={placeholder}>
          {value ? (
            <span className="flex items-center">
              <span className="mr-2">{value.flag}</span>
              {value.name}
            </span>
          ) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="text-white bg-gray-800">
        <div
          id="country-dropdown-scrollable-content"
          style={{ maxHeight: 300, overflowY: "auto" }}
        >
          <div className="p-2 sticky top-0 bg-popover z-10">
            <input
              type="text"
              className="w-full px-2 py-1 border rounded text-sm text-black"
              placeholder="Search country..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              autoFocus
            />
          </div>
          <InfiniteScroll
            dataLength={countries.length}
            next={() => setPage((p) => p + 1)}
            hasMore={hasMore}
            loader={
              loading ? (
                <div className="p-2 text-center text-xs text-muted-foreground">
                  Loading...
                </div>
              ) : null
            }
            scrollableTarget="country-dropdown-scrollable-content"
            style={{ overflow: "visible" }}
          >
            {countries.map((country) => (
              <SelectItem
                key={country.id}
                value={country.id}
                className="hover:text-black focus:text-black"
              >
                <span className="mr-2">{country.flag}</span>
                {country.name}
              </SelectItem>
            ))}
          </InfiniteScroll>
          {!hasMore && !loading && countries.length === 0 && (
            <div className="p-2 text-center text-xs text-muted-foreground">
              No countries found.
            </div>
          )}
        </div>
      </SelectContent>
    </Select>
  );
};

export default CountryDropdown;
