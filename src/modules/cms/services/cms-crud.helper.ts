import { NotFoundException } from '@nestjs/common';
import { Op, type Model, type ModelStatic, type Order, type WhereOptions } from 'sequelize';
import type {
  DefaultFindAllDto,
  FindAllResult,
} from '../../../common/contracts/default-find-all.contract';

export async function listPaginated<T extends Model>(
  model: ModelStatic<T>,
  query: DefaultFindAllDto,
  searchFields: string[],
  extraWhere: Record<string, unknown> = {},
  order: Order = [
    ['sortOrder', 'ASC'],
    ['createdAt', 'DESC'],
  ],
): Promise<FindAllResult<T>> {
  const conditions: WhereOptions[] = [];

  for (const [key, value] of Object.entries(extraWhere)) {
    if (value !== undefined) {
      conditions.push({ [key]: value });
    }
  }

  if (query.search && searchFields.length > 0) {
    conditions.push({
      [Op.or]: searchFields.map((field) => ({
        [field]: { [Op.iLike]: `%${query.search}%` },
      })),
    });
  }

  const where = conditions.length > 0 ? { [Op.and]: conditions } : undefined;

  const { rows, count } = await model.findAndCountAll({
    where,
    order,
    limit: query.limit,
    offset: query.offset,
  });

  return {
    items: rows,
    total: count,
    limit: query.limit,
    offset: query.offset,
  };
}

export async function findEntityOrThrow<T extends Model>(
  model: ModelStatic<T>,
  id: string,
  label: string,
): Promise<T> {
  const row = await model.findByPk(id);
  if (!row) {
    throw new NotFoundException(`${label} not found`);
  }
  return row;
}

export async function updateEntity<T extends Model>(
  model: ModelStatic<T>,
  id: string,
  payload: Record<string, any>,
  label: string,
): Promise<T> {
  const row = await findEntityOrThrow(model, id, label);
  return row.update(payload);
}

export async function softDeleteEntity<T extends Model>(
  model: ModelStatic<T>,
  id: string,
  label: string,
): Promise<{ message: string }> {
  const row = await findEntityOrThrow(model, id, label);
  await row.destroy();
  return { message: `${label} deleted successfully` };
}
