import {
    IsString,
    IsIn,
    IsInt,
    Min,
    Max,
    Length,
} from 'class-validator';

export class CreateMenuDto {
    @IsString()
    @Length(1, 120)
    name: string;

    @IsString()
    @Length(1, 60)
    shop: string;

    @IsString()
    @IsIn(['rice', 'noodle', 'drink', 'dessert'])
    category: string;

    @IsInt()
    @Min(10)
    @Max(500)
    price: number;

    @IsInt()
    @Min(0)
    @Max(5)
    spicyLevel: number;
}