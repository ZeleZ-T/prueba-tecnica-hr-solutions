export default class MaintenanceRequestDTO {
    constructor(
        readonly startCycle: number,
        readonly endCycle: number,
        readonly recurrenceType: "maintenance" | "cycles",
        readonly every: number
    ) {}
}