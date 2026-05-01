import { cn, formatDate, formatCurrency, debounce, throttle } from "./utils";

describe("cn utility", () => {
  it("merges class names correctly", () => {
    expect(cn("class1", "class2")).toBe("class1 class2");
  });

  it("handles conditional classes", () => {
    expect(cn("base", true && "conditional")).toBe("base conditional");
    expect(cn("base", false && "conditional")).toBe("base");
  });

  it("handles undefined and null", () => {
    expect(cn("base", undefined, null)).toBe("base");
  });

  it("merges Tailwind classes correctly", () => {
    // tailwind-merge should handle conflicting classes
    expect(cn("p-4", "p-6")).toBe("p-6");
  });

  it("handles arrays of classes", () => {
    expect(cn(["class1", "class2"], "class3")).toBe("class1 class2 class3");
  });

  it("handles objects with conditional classes", () => {
    expect(cn({ class1: true, class2: false })).toBe("class1");
  });
});

describe("formatDate", () => {
  it("formats date correctly", () => {
    // Use UTC date to avoid timezone issues
    const date = new Date("2024-01-15T12:00:00Z");
    const formatted = formatDate(date);
    expect(formatted).toMatch(/January/);
    expect(formatted).toMatch(/2024/);
  });

  it("handles different dates", () => {
    const date = new Date("2024-12-25T12:00:00Z");
    const formatted = formatDate(date);
    expect(formatted).toMatch(/December/);
    expect(formatted).toMatch(/2024/);
  });

  it("formats date with correct format", () => {
    const date = new Date("2024-06-15T12:00:00Z");
    const formatted = formatDate(date);
    // Should be in format "Month Day, Year"
    expect(formatted).toMatch(/^\w+ \d{1,2}, \d{4}$/);
  });
});

describe("formatCurrency", () => {
  it("formats USD currency by default", () => {
    expect(formatCurrency(1000)).toBe("$1,000.00");
  });

  it("formats currency with custom currency code", () => {
    expect(formatCurrency(1000, "EUR")).toMatch(/1,000.00/);
  });

  it("handles decimal amounts", () => {
    expect(formatCurrency(1234.56)).toBe("$1,234.56");
  });

  it("handles zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });
});

describe("debounce", () => {
  jest.useFakeTimers();

  afterEach(() => {
    jest.clearAllTimers();
  });

  it("delays function execution", () => {
    const func = jest.fn();
    const debouncedFunc = debounce(func, 100);

    debouncedFunc();
    expect(func).not.toHaveBeenCalled();

    jest.advanceTimersByTime(100);
    expect(func).toHaveBeenCalledTimes(1);
  });

  it("cancels previous calls when called multiple times", () => {
    const func = jest.fn();
    const debouncedFunc = debounce(func, 100);

    debouncedFunc();
    debouncedFunc();
    debouncedFunc();

    jest.advanceTimersByTime(100);
    expect(func).toHaveBeenCalledTimes(1);
  });

  it("passes arguments correctly", () => {
    const func = jest.fn();
    const debouncedFunc = debounce(func, 100);

    debouncedFunc("arg1", "arg2");
    jest.advanceTimersByTime(100);

    expect(func).toHaveBeenCalledWith("arg1", "arg2");
  });
});

describe("throttle", () => {
  jest.useFakeTimers();

  afterEach(() => {
    jest.clearAllTimers();
  });

  it("executes function immediately on first call", () => {
    const func = jest.fn();
    const throttledFunc = throttle(func, 100);

    throttledFunc();
    expect(func).toHaveBeenCalledTimes(1);
  });

  it("throttles subsequent calls within limit", () => {
    const func = jest.fn();
    const throttledFunc = throttle(func, 100);

    throttledFunc();
    throttledFunc();
    throttledFunc();

    expect(func).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(100);
    throttledFunc();
    expect(func).toHaveBeenCalledTimes(2);
  });

  it("passes arguments correctly", () => {
    const func = jest.fn();
    const throttledFunc = throttle(func, 100);

    throttledFunc("arg1", "arg2");
    expect(func).toHaveBeenCalledWith("arg1", "arg2");
  });
});
