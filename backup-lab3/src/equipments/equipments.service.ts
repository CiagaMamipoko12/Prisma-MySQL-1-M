
import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';

import { equipmentsData } from './equipments.data.js';

import {
    CreateEquipmentSchema,
    type CreateEquipmentDto,
    type UpdateEquipmentDto,
    type EquipmentQueryDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {

    create(createEquipmentDto: CreateEquipmentDto) {
        const newEquipment = {
            id: equipmentsData.length + 1,
            ...createEquipmentDto,
        };

        equipmentsData.push(newEquipment);

        return newEquipment;
    }

    findAll(
        category?: EquipmentQueryDto['category'],
        page = 1,
        limit = 10,
    ) {
        const filtered = category
            ? equipmentsData.filter(
                (equipment) => equipment.category === category,
            )
            : equipmentsData;

        const total = filtered.length;

        const data = filtered.slice(
            (page - 1) * limit,
            page * limit,
        );

        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    findOne(id: number) {
        return equipmentsData.find(
            (equipment) => equipment.id === id,
        );
    }

    update(
        id: number,
        updateEquipmentDto: UpdateEquipmentDto,
    ) {
        const equipment = equipmentsData.find(
            (item) => item.id === id,
        );

        if (!equipment) {
            return null;
        }

        const { id: _currentId, ...currentData } = equipment;

        const result = CreateEquipmentSchema.safeParse({
            ...currentData,
            ...updateEquipmentDto,
        });

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.length > 0
                    ? issue.path.join('.')
                    : 'body',
                message: issue.message,
            }));

            throw new BadRequestException({
                statusCode: 400,
                message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
                errors,
            });
        }

        Object.assign(equipment, updateEquipmentDto);

        return equipment;
    }

    remove(id: number) {
        const index = equipmentsData.findIndex(
            (item) => item.id === id,
        );

        if (index === -1) {
            return null;
        }

        return equipmentsData.splice(index, 1);
    }
}
