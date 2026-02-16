export default class Maintenance {
    constructor(
        readonly id: string,
        readonly start_cycle: number,
        readonly end_cycle: number,
        readonly recurrence_type: string,
        readonly every: number,
        readonly result: JSON,
        readonly created_at: Date
    ) {}
}