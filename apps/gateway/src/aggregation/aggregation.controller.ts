import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AggregationService } from './aggregation.service';

@ApiTags('dashboard')
@Controller('dashboard')
export class AggregationController {
  constructor(private readonly aggregationService: AggregationService) {}

  @Get()
  @ApiOperation({
    summary:
      'Aggregated view combining products-service and orders-service. Never fails outright — each section reports ok:false with an error if that service timed out or errored.',
  })
  getDashboard() {
    return this.aggregationService.getDashboard();
  }
}
