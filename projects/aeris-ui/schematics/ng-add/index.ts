import { NodePackageInstallTask } from '@angular-devkit/schematics/tasks';
import { addFeatures } from './features';
import { type Rule } from '@angular-devkit/schematics';

import type { AerisNgAddSchema } from './schema';
import { resolveAerisSetup } from './options';
import { applyAerisSetup, getApplicationNames } from './workspace';

export function ngAdd(options: AerisNgAddSchema): Rule {
  return async (tree, context) => {
    const applications = await getApplicationNames(tree);
    const setup = await resolveAerisSetup(tree, context, options, applications);
    const result = await applyAerisSetup(tree, context, setup);
    const added = addFeatures(result, setup.features);
    if (added.length) {
      context.logger.info('Installing optional dependencies: ' + added.join(', '));
      context.addTask(new NodePackageInstallTask());
    }
    return result;
  };
}
