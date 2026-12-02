import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { InvitationStatus } from '../enums/invitation-status.enum';

@Schema({ timestamps: true })
export class Invitation {
  @Prop({ required: true })
  vehicleId: string;

  @Prop({ required: true })
  vehicleName: string;

  @Prop({ required: true })
  ownerId: string;

  @Prop({ required: true })
  ownerEmail: string;

  @Prop({ required: true })
  invitedUserId: string;

  @Prop({ required: true })
  invitedEmail: string;

  @Prop({
    type: String,
    enum: Object.values(InvitationStatus),
    default: InvitationStatus.Pending,
  })
  status: InvitationStatus;

  @Prop({ type: Date, default: Date.now })
  invitedAt: Date;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);

InvitationSchema.index(
  { vehicleId: 1, invitedUserId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: InvitationStatus.Pending },
  },
);
