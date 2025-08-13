import { SetMetadata } from '@nestjs/common';
import { Public, IS_PUBLIC_KEY } from './public.decorator';

jest.mock('@nestjs/common', () => ({
  SetMetadata: jest.fn(),
}));

describe('Public Decorator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should set metadata with correct key and value', () => {
    // Execute
    Public();

    // Verify
    expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
    expect(SetMetadata).toHaveBeenCalledTimes(1);
  });

  it('should be usable as a method decorator', () => {
    // Define a test class
    class TestClass {
      @Public()
      testMethod() {
        return 'test';
      }
    }

    // Create instance
    const instance = new TestClass();

    // Verify the decorator was applied
    expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
    expect(instance.testMethod()).toBe('test');
  });

  it('should be usable as a class decorator', () => {
    // Define and decorate a test class
    @Public()
    class TestClass {
      testMethod() {
        return 'test';
      }
    }

    // Create instance
    const instance = new TestClass();

    // Verify the decorator was applied
    expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
    expect(instance.testMethod()).toBe('test');
  });

  describe('edge cases', () => {
    it('should handle multiple decorations on same method', () => {
      class TestClass {
        @Public()
        @Public()
        testMethod() {
          return 'test';
        }
      }

      // Create instance
      const instance = new TestClass();

      // Verify SetMetadata was called twice
      expect(SetMetadata).toHaveBeenCalledTimes(2);
      expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
      expect(instance.testMethod()).toBe('test');
    });

    it('should handle decoration on empty method', () => {
      class TestClass {
        @Public()
        testMethod() {}
      }

      // Create instance
      const instance = new TestClass();

      // Verify
      expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
      expect(instance.testMethod()).toBeUndefined();
    });

    it('should preserve method functionality', () => {
      class TestClass {
        private value = 'initial';

        @Public()
        setValue(newValue: string) {
          this.value = newValue;
        }

        getValue() {
          return this.value;
        }
      }

      // Create instance and test
      const instance = new TestClass();
      instance.setValue('updated');

      // Verify
      expect(SetMetadata).toHaveBeenCalledWith(IS_PUBLIC_KEY, true);
      expect(instance.getValue()).toBe('updated');
    });
  });

  describe('constants', () => {
    it('should export IS_PUBLIC_KEY constant', () => {
      expect(IS_PUBLIC_KEY).toBe('isPublic');
    });
  });
});
