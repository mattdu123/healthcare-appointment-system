import { SetMetadata } from '@nestjs/common';
import { Roles, ROLES_KEY } from './roles.decorator';
import { Role } from '@prisma/client';

jest.mock('@nestjs/common', () => ({
  SetMetadata: jest.fn(),
}));

describe('Roles Decorator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should set metadata with correct key and roles', () => {
    const roles = [Role.COMPANY_ADMIN];

    // Execute
    Roles(...roles);

    // Verify
    expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, roles);
    expect(SetMetadata).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple roles', () => {
    const roles = [Role.COMPANY_ADMIN, Role.SUPER_USER];

    Roles(...roles);

    expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, roles);
  });

  it('should be usable as a method decorator', () => {
    class TestClass {
      @Roles(Role.COMPANY_ADMIN)
      testMethod() {
        return 'test';
      }
    }

    const instance = new TestClass();

    expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [Role.COMPANY_ADMIN]);
    expect(instance.testMethod()).toBe('test');
  });

  it('should be usable as a class decorator', () => {
    @Roles(Role.COMPANY_ADMIN)
    class TestClass {
      testMethod() {
        return 'test';
      }
    }

    const instance = new TestClass();

    expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [Role.COMPANY_ADMIN]);
    expect(instance.testMethod()).toBe('test');
  });

  describe('edge cases', () => {
    it('should handle empty roles array', () => {
      Roles();

      expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, []);
    });

    it('should handle multiple decorations on same method', () => {
      class TestClass {
        @Roles(Role.COMPANY_ADMIN)
        @Roles(Role.SUPER_USER)
        testMethod() {
          return 'test';
        }
      }

      const instance = new TestClass();

      expect(SetMetadata).toHaveBeenCalledTimes(2);
      expect(instance.testMethod()).toBe('test');
    });

    it('should handle decoration on empty method', () => {
      class TestClass {
        @Roles(Role.COMPANY_ADMIN)
        testMethod() {}
      }

      const instance = new TestClass();

      expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [Role.COMPANY_ADMIN]);
      expect(instance.testMethod()).toBeUndefined();
    });

    it('should preserve method functionality', () => {
      class TestClass {
        private value = 'initial';

        @Roles(Role.COMPANY_ADMIN)
        setValue(newValue: string) {
          this.value = newValue;
        }

        getValue() {
          return this.value;
        }
      }

      const instance = new TestClass();
      instance.setValue('updated');

      expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [Role.COMPANY_ADMIN]);
      expect(instance.getValue()).toBe('updated');
    });

    it('should handle combination with other decorators', () => {
      const OtherDecorator = () => SetMetadata('other', true);

      class TestClass {
        @Roles(Role.COMPANY_ADMIN)
        @OtherDecorator()
        testMethod() {
          return 'test';
        }
      }

      const instance = new TestClass();

      expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [Role.COMPANY_ADMIN]);
      expect(SetMetadata).toHaveBeenCalledWith('other', true);
      expect(instance.testMethod()).toBe('test');
    });
  });

  describe('constants', () => {
    it('should export ROLES_KEY constant', () => {
      expect(ROLES_KEY).toBe('roles');
    });
  });

  describe('type safety', () => {
    it('should accept valid Role enum values', () => {
      // This should compile without type errors
      Roles(Role.COMPANY_ADMIN, Role.SUPER_USER, Role.ANNOTATOR);

      expect(SetMetadata).toHaveBeenCalledWith(ROLES_KEY, [
        Role.COMPANY_ADMIN,
        Role.SUPER_USER,
        Role.ANNOTATOR,
      ]);
    });
  });
});
